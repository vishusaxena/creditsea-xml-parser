const fs = require("fs");
const path = require("path");
const ParsedCreditReport = require("../models/ParsedCreditReport");
const {
  uploadAndParseXml,
  getReports,
  getReportById,
} = require("../controllers/uploadController");

jest.mock("../models/ParsedCreditReport");

describe("Upload Controller Unit Tests", () => {
  let mockReq, mockRes;

  beforeEach(() => {
    mockReq = {};
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    jest.clearAllMocks();
  });

  test("should return 400 if no file uploaded", async () => {
    mockReq.file = null;

    await uploadAndParseXml(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "No file uploaded" });
  });

  test("should parse XML and save to DB", async () => {
    const xmlData = `
      <INProfileResponse>
        <Current_Application>
          <Current_Application_Details>
            <Current_Applicant_Details>
              <First_Name>John</First_Name>
              <Last_Name>Doe</Last_Name>
              <MobilePhoneNumber>9876543210</MobilePhoneNumber>
              <Income_Tax_PAN>ABCDE1234F</Income_Tax_PAN>
            </Current_Applicant_Details>
          </Current_Application_Details>
        </Current_Application>
        <SCORE>
          <BureauScore>750</BureauScore>
        </SCORE>
        <CAIS_Account>
          <CAIS_Summary>
            <Credit_Account>
              <Credit_Account_Total>2</Credit_Account_Total>
              <Credit_Account_Active>1</Credit_Account_Active>
              <Credit_Account_Closed>1</Credit_Account_Closed>
            </Credit_Account>
          </CAIS_Summary>
        </CAIS_Account>
      </INProfileResponse>
    `;

    mockReq.file = { buffer: Buffer.from(xmlData) };

    ParsedCreditReport.create.mockResolvedValue({
      _id: "123",
      basicDetails: { name: "John Doe", pan: "ABCDE1234F" },
    });

    await uploadAndParseXml(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(201);
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining("parsed and saved"),
        data: expect.any(Object),
      })
    );
  });

  test("getReports should return list of reports", async () => {
    const mockReports = [{ _id: "1" }, { _id: "2" }];
    ParsedCreditReport.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(mockReports),
    });

    await getReports(mockReq, mockRes);

    expect(ParsedCreditReport.find).toHaveBeenCalled(); // extra safety check
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith({
      count: mockReports.length,
      data: mockReports,
    });
  });

  test("getReportById should return 404 if not found", async () => {
    ParsedCreditReport.findById.mockResolvedValue(null);
    mockReq.params = { id: "invalid-id" };

    await getReportById(mockReq, mockRes);

    expect(ParsedCreditReport.findById).toHaveBeenCalledWith("invalid-id");
    expect(mockRes.status).toHaveBeenCalledWith(404);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "Report not found" });
  });

  test("getReportById should return report data", async () => {
    const fakeReport = { _id: "1", basicDetails: { name: "Riya" } };
    ParsedCreditReport.findById.mockResolvedValue(fakeReport);
    mockReq.params = { id: "1" };

    await getReportById(mockReq, mockRes);

    expect(ParsedCreditReport.findById).toHaveBeenCalledWith("1");
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith({ data: fakeReport });
  });
});
