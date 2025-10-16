const request = require("supertest");
const express = require("express");
const multer = require("multer");
const uploadRoutes = require("../routes/uploadRoute");
const ParsedCreditReport = require("../models/ParsedCreditReport");

jest.mock("../models/ParsedCreditReport");

const app = express();
app.use(express.json());
app.use("/", uploadRoutes);

describe("Upload Routes Integration Tests", () => {
  test("POST /upload should return 400 if no file", async () => {
    const res = await request(app).post("/upload");
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("No file uploaded");
  });

  test("POST /upload should parse valid XML", async () => {
    const xml = `
      <INProfileResponse>
        <Current_Application>
          <Current_Application_Details>
            <Current_Applicant_Details>
              <First_Name>Riya</First_Name>
              <Last_Name>Saxena</Last_Name>
            </Current_Applicant_Details>
          </Current_Application_Details>
        </Current_Application>
      </INProfileResponse>
    `;

    ParsedCreditReport.create.mockResolvedValue({
      _id: "mock123",
      basicDetails: { name: "Riya Saxena" },
    });

    const res = await request(app)
      .post("/upload")
      .attach("file", Buffer.from(xml), "report.xml");

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toContain("parsed and saved");
    expect(res.body.data.basicDetails.name).toBe("Riya Saxena");
  });

  test("GET /reports should return all reports", async () => {
    ParsedCreditReport.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([{ _id: "1" }, { _id: "2" }]),
    });

    const res = await request(app).get("/reports");

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test("GET /reports/:id should return 404 for invalid id", async () => {
    ParsedCreditReport.findById.mockResolvedValue(null);

    const res = await request(app).get("/reports/invalid123");

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("Report not found");
  });

  test("GET /reports/:id should return specific report", async () => {
    const mockReport = { _id: "1", basicDetails: { name: "Riya" } };
    ParsedCreditReport.findById.mockResolvedValue(mockReport);

    const res = await request(app).get("/reports/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.data.basicDetails.name).toBe("Riya");
  });
});
