// controllers/uploadController.js
const { XMLParser } = require("fast-xml-parser");
const ParsedCreditReport = require("../models/ParsedCreditReport.js");

/**
 * Helpers
 */
const ensureArray = (v) => {
  if (v === undefined || v === null) return [];
  return Array.isArray(v) ? v : [v];
};

const toInt = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
};

const toFloat = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const pickFirstString = (...vals) => {
  for (const v of vals) {
    if (v !== undefined && v !== null && String(v).trim() !== "")
      return String(v).trim();
  }
  return "";
};

const getNested = (obj, path = []) => {
  return path.reduce(
    (acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined),
    obj
  );
};

const mapAccount = (accRaw) => {
  // Map fields present in your sample XML
  return {
    type:
      pickFirstString(
        accRaw.Account_Type,
        accRaw.Account_Type || accRaw.AccountType || accRaw.Portfolio_Type
      ) || "",
    bank:
      pickFirstString(
        accRaw.Subscriber_Name,
        accRaw.SubscriberName,
        accRaw.Bank
      ) || "Unknown",
    address: pickFirstString(
      accRaw.First_Line_Of_Address_non_normalized,
      accRaw.Second_Line_Of_Address_non_normalized,
      accRaw.Third_Line_Of_Address_non_normalized,
      accRaw.Address
    ),
    accountNumber:
      pickFirstString(
        accRaw.Account_Number,
        accRaw.AccountNumber,
        accRaw.AccountNumber
      ) || "",
    amountOverdue: toFloat(
      accRaw.Amount_Past_Due ?? accRaw.AmountPastDue ?? accRaw.Amount_Past_Due,
      0
    ),
    currentBalance: toFloat(
      accRaw.Current_Balance ?? accRaw.CurrentBalance ?? accRaw.CurrentBalance,
      0
    ),
    raw: accRaw, // keep raw for debugging if you want
  };
};

const extractBasicFromINProfile = (jsonRoot) => {
  // Path used by your example file:
  // Current_Application -> Current_Application_Details -> Current_Applicant_Details -> First_Name / Last_Name
  const applicant =
    getNested(jsonRoot, [
      "Current_Application",
      "Current_Application_Details",
      "Current_Applicant_Details",
    ]) || {};
  const first = applicant.First_Name || applicant.FirstName || "";
  const last = applicant.Last_Name || applicant.LastName || "";
  const name = [first, last].filter(Boolean).join(" ").trim();

  // Phone may be under applicant or CAIS holder phone details
  const phone =
    applicant.MobilePhoneNumber ||
    applicant.MobilePhone ||
    getNested(jsonRoot, [
      "CAIS_Account",
      "CAIS_Account_DETAILS",
      "CAIS_Holder_Phone_Details",
      "Telephone_Number",
    ]) ||
    getNested(jsonRoot, [
      "CAIS_Account",
      "CAIS_Account_DETAILS",
      "CAIS_Holder_Phone_Details",
      "Telephone_Number",
    ]) ||
    "";

  // PAN often under CAIS_Holder_Details.Income_TAX_PAN
  const pan =
    getNested(jsonRoot, [
      "CAIS_Account",
      "CAIS_Account_DETAILS",
      "CAIS_Holder_Details",
      "Income_TAX_PAN",
    ]) ||
    getNested(jsonRoot, [
      "CAIS_Account",
      "CAIS_Account_DETAILS",
      "CAIS_Holder_ID_Details",
      "Income_TAX_PAN",
    ]) ||
    applicant.IncomeTaxPan ||
    applicant.Income_Tax_PAN ||
    "";

  return {
    name: name || "",
    mobile: phone || "",
    pan: pan || "",
  };
};

const extractReportSummary = (jsonRoot) => {
  // CAIS_Summary and Total_Outstanding_Balance contain what we need in sample
  const caisSummary =
    getNested(jsonRoot, ["CAIS_Account", "CAIS_Summary", "Credit_Account"]) ||
    {};
  const totalOutstanding =
    getNested(jsonRoot, [
      "CAIS_Account",
      "CAIS_Summary",
      "Total_Outstanding_Balance",
    ]) ||
    getNested(jsonRoot, ["CAIS_Account", "Total_Outstanding_Balance"]) ||
    getNested(jsonRoot, ["CAIS_Account", "CAIS_Summary"]) ||
    {};

  return {
    totalAccounts: toInt(
      caisSummary.CreditAccountTotal ?? caisSummary.Credit_Account_Total ?? 0,
      0
    ),
    activeAccounts: toInt(
      caisSummary.CreditAccountActive ?? caisSummary.Credit_Account_Active ?? 0,
      0
    ),
    closedAccounts: toInt(
      caisSummary.CreditAccountClosed ?? caisSummary.Credit_Account_Closed ?? 0,
      0
    ),
    currentBalance: toFloat(
      totalOutstanding.Outstanding_Balance_All ??
        totalOutstanding.Outstanding_Balance_All ??
        0,
      0
    ),
    securedAmount: toFloat(
      totalOutstanding.Outstanding_Balance_Secured ??
        totalOutstanding.Outstanding_Balance_Secured ??
        0,
      0
    ),
    unsecuredAmount: toFloat(
      totalOutstanding.Outstanding_Balance_UnSecured ??
        totalOutstanding.Outstanding_Balance_UnSecured ??
        0,
      0
    ),
    last7DaysCredit: toInt(
      getNested(jsonRoot, ["TotalCAPS_Summary", "TotalCAPSLast7Days"]) ?? 0,
      0
    ),
  };
};

const extractScore = (jsonRoot) => {
  // Score may be under SCORE.BureauScore in your sample
  const sc =
    getNested(jsonRoot, ["SCORE", "BureauScore"]) ||
    getNested(jsonRoot, ["SCORE", "BureauScore"]);
  return toInt(sc ?? 0, 0);
};

const collectAccounts = (jsonRoot) => {
  // CAIS_Account -> CAIS_Account_DETAILS may be an array of repeat nodes
  const caisAccount = jsonRoot.CAIS_Account ?? jsonRoot.CAIS_Account ?? {};
  let details = jsonRoot.CAIS_Account?.CAIS_Account_DETAILS ?? [];

  // In some parser shapes, CAIS_Account may itself be an array or have CAIS_Account_DETAILS repeated;
  if (!details || details === undefined) {
    // try alternative shape
    details = getNested(jsonRoot, ["CAIS_Account_DETAILS"]) || [];
  }

  details = ensureArray(details);

  // Each CAIS_Account_DETAILS may contain multiple nested CAIS_Holder blocks, ensure mapping
  const accounts = details.map((d) => mapAccount(d));
  return accounts;
};

/**
 * Controller
 */
const uploadAndParseXml = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const xmlData = req.file.buffer.toString("utf8");

    // Configure parser to preserve tags and values
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
      parseTagValue: true,
      trimValues: true,
      textNodeName: "#text",
    });

    const jsonObj = parser.parse(xmlData);

    // Determine root (support multiple possible roots)
    const root =
      jsonObj?.INProfileResponse ??
      jsonObj?.CreditReport ??
      jsonObj?.Report ??
      jsonObj;

    // Some files may nest the real payload under a child node - attempt to find the accounting root:
    const possiblePayload =
      root?.INProfileResponse ?? // unlikely but safe
      root?.Report ??
      root;

    // Extract basic details using helper tuned for INProfileResponse style
    const basicFromIN = extractBasicFromINProfile(possiblePayload);

    // Extract summary and score
    const reportSummary = extractReportSummary(possiblePayload);
    const creditScore = extractScore(possiblePayload);

    // Collect accounts
    const creditAccounts = collectAccounts(possiblePayload);

    // Build final object to save
    const parsed = {
      basicDetails: {
        name: basicFromIN.name,
        mobile: basicFromIN.mobile,
        pan: basicFromIN.pan,
        creditScore: creditScore,
      },
      reportSummary,
      creditAccounts,
      raw: possiblePayload, // optionally store raw parsed JSON for debugging (can be large)
      uploadedAt: new Date(),
    };

    // Debug log: comment out in production
    console.log("Parsed object preview:", {
      basicDetails: parsed.basicDetails,
      reportSummary: parsed.reportSummary,
      creditAccountsCount: parsed.creditAccounts.length,
    });

    const savedData = await ParsedCreditReport.create(parsed);

    res.status(201).json({
      message: "✅ XML parsed and saved successfully",
      data: savedData,
    });
  } catch (error) {
    console.error("Error parsing XML:", error);
    res.status(500).json({
      message: "❌ Failed to parse XML",
      error: error.message,
    });
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await ParsedCreditReport.find().sort({ createdAt: -1 });
    res.status(200).json({ count: reports.length, data: reports });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Failed to fetch reports", error: error.message });
  }
};
const getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    const report = await ParsedCreditReport.findById(id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.status(200).json({ data: report });
  } catch (error) {
    console.error("Error fetching report:", error);
    res.status(500).json({
      message: "Failed to fetch report",
      error: error.message,
    });
  }
};

module.exports = { uploadAndParseXml, getReports, getReportById };
