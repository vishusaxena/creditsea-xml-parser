import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import ReportsList from "../pages/ReportsList";

jest.mock("axios");

const createTestClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

const renderWithProviders = (ui) => {
  const client = createTestClient();
  return render(
    <QueryClientProvider client={client}>
      <BrowserRouter>{ui}</BrowserRouter>
    </QueryClientProvider>
  );
};

describe("ReportsList Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders loading state", () => {
    axios.get.mockReturnValue(new Promise(() => {})); 
    renderWithProviders(<ReportsList />);
    expect(screen.getByText(/loading reports/i)).toBeInTheDocument();
  });

  test("renders reports list after fetch", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        data: [
          {
            _id: "1",
            basicDetails: {
              name: "John Doe",
              pan: "ABCDE1234F",
              creditScore: 720,
            },
            reportSummary: { totalAccounts: 3 },
            uploadedAt: new Date().toISOString(),
          },
        ],
      },
    });

    renderWithProviders(<ReportsList />);

    await waitFor(() => {
      expect(screen.getByText(/John Doe/i)).toBeInTheDocument();

      const headers = screen.getAllByText(/Uploaded Reports/i);
      expect(headers.length).toBeGreaterThan(0);
    });
  });

  test("filters reports by name", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        data: [
          { _id: "1", basicDetails: { name: "Alice" } },
          { _id: "2", basicDetails: { name: "Bob" } },
        ],
      },
    });

    renderWithProviders(<ReportsList />);

    await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());

    const searchInput = screen.getByPlaceholderText(/search by name/i);
    fireEvent.change(searchInput, { target: { value: "Bob" } });

    expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
  });

  test("shows error message when API fails", async () => {
    axios.get.mockRejectedValueOnce(new Error("Network error"));

    renderWithProviders(<ReportsList />);

    await waitFor(() => {
      expect(screen.getByText(/error loading reports/i)).toBeInTheDocument();
    });
  });
});
