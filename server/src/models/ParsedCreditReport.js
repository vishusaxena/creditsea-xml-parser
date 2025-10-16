const mongoose = require("mongoose");

const creditAccountSchema = new mongoose.Schema({
  type: { type: String },
  bank: { type: String },
  accountNumber: { type: String },
  ownership: { type: String },
  openedDate: { type: Date },
  lastPaymentDate: { type: Date },
  closedDate: { type: Date },
  currentBalance: { type: Number, default: 0 },
  amountOverdue: { type: Number, default: 0 },
  sanctionedAmount: { type: Number, default: 0 },
  highCredit: { type: Number, default: 0 },
  repaymentTenure: { type: Number, default: 0 },
  paymentHistory: { type: String },
  address: { type: String },
  city: { type: String },
  state: { type: String },
  pincode: { type: String },
  raw: { type: Object },
});

const basicDetailsSchema = new mongoose.Schema({
  name: { type: String },
  mobile: { type: String },
  pan: { type: String },
  dob: { type: String },
  gender: { type: String },
  email: { type: String },
  creditScore: { type: Number },
  scoreProvider: { type: String }, // e.g. Experian / CIBIL
  scoreDate: { type: Date },
});

const reportSummarySchema = new mongoose.Schema({
  totalAccounts: { type: Number, default: 0 },
  activeAccounts: { type: Number, default: 0 },
  closedAccounts: { type: Number, default: 0 },
  currentBalance: { type: Number, default: 0 },
  securedAmount: { type: Number, default: 0 },
  unsecuredAmount: { type: Number, default: 0 },
  last7DaysCredit: { type: Number, default: 0 },
  totalOverdueAmount: { type: Number, default: 0 },
  totalSanctionedAmount: { type: Number, default: 0 },
});

const parsedCreditReportSchema = new mongoose.Schema(
  {
    basicDetails: basicDetailsSchema,
    reportSummary: reportSummarySchema,
    creditAccounts: [creditAccountSchema],
    raw: { type: Object }, // Optional: entire parsed XML JSON for debugging
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

parsedCreditReportSchema.index({ "basicDetails.pan": 1 });
parsedCreditReportSchema.index({ uploadedAt: -1 });

module.exports = mongoose.model("ParsedCreditReport", parsedCreditReportSchema);
