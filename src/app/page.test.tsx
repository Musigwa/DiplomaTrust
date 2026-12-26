import { render, screen } from "@testing-library/react";
import Home from "./page";

describe("Home", function () {
  it("shows the DiplomaTrust title", function () {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "DiplomaTrust" })).toBeVisible();
  });
});
