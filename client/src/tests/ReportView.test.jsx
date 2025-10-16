import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axios from "axios";
import ReportView from "../pages/ReportView";

jest.mock("axios");


const createTestClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

const renderWithRoute = (id = "1", client) => {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[`/dashboard/report/${id}`]}>
        <Routes>
          <Route path="/dashboard/report/:id" element={<ReportView />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe("ReportView Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders loading state initially", () => {
    axios.get.mockReturnValue(new Promise(() => {})); 
    const client = createTestClient();

    renderWithRoute("1", client);
    expect(screen.getByText(/loading report details/i)).toBeInTheDocument();
  });

  test("renders report data when fetched", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        data: {
          _id: "1",
          uploadedAt: new Date().toISOString(),
          basicDetails: {
            name: "Riya",
            pan: "ABCDE1234F",
            mobile: "9876543210",
            creditScore: 800,
          },
          reportSummary: {
            totalAccounts: 3,
            activeAccounts: 2,
            closedAccounts: 1,
          },
          creditAccounts: [],
        },
      },
    });

    const client = createTestClient();
    renderWithRoute("1", client);

    await waitFor(() => {
      expect(screen.getByText(/Riya/)).toBeInTheDocument();
      expect(screen.getByText(/ABCDE1234F/)).toBeInTheDocument();
      expect(screen.getByText(/Credit Score/i)).toBeInTheDocument();
      expect(screen.getByText(/Back to Dashboard/i)).toBeInTheDocument();
    });
  });

  test("shows error if API fails", async () => {
    axios.get.mockRejectedValueOnce(new Error("Server Error"));
    const client = createTestClient();

    renderWithRoute("1", client);

    await waitFor(() => {
      expect(screen.getByText(/error loading report/i)).toBeInTheDocument();
    });
  });
});
