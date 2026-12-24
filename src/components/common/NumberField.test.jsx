import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NumberField } from "./NumberField";

const setup = (props) => {
  const onValueChange = jest.fn();
  const Harness = () => {
    const [value, setValue] = useState(0);
    return (
      <>
        <NumberField
          label="Amount"
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            setValue(next);
          }}
          {...props}
        />
        <button onClick={() => setValue(7)}>Set 7</button>
      </>
    );
  };
  render(<Harness />);
  return { onValueChange, field: screen.getByLabelText("Amount") };
};

describe("NumberField", () => {
  test("can be emptied and retyped without a leading zero", async () => {
    const { field, onValueChange } = setup();
    await userEvent.clear(field);
    expect(field).toHaveValue(null);
    await userEvent.type(field, "5000");
    expect(field.value).toBe("5000");
    expect(onValueChange).toHaveBeenLastCalledWith(5000);
  });

  test("accepts negative numbers", async () => {
    const { field, onValueChange } = setup();
    await userEvent.clear(field);
    await userEvent.type(field, "-5000");
    expect(onValueChange).toHaveBeenLastCalledWith(-5000);
  });

  test("reports clamped values and shows them on blur", () => {
    const { field, onValueChange } = setup({ min: 62, max: 120 });
    fireEvent.change(field, { target: { value: "850" } });
    expect(onValueChange).toHaveBeenLastCalledWith(120);
    expect(field).toHaveValue(850);
    fireEvent.blur(field);
    expect(field).toHaveValue(120);
  });

  test("an empty field counts as 0 and shows it on blur", () => {
    const { field, onValueChange } = setup();
    fireEvent.change(field, { target: { value: "12" } });
    fireEvent.change(field, { target: { value: "" } });
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    fireEvent.blur(field);
    expect(field).toHaveValue(0);
  });

  test("with allowEmpty, an empty field is null and stays empty", () => {
    const { field, onValueChange } = setup({ allowEmpty: true });
    fireEvent.change(field, { target: { value: "12" } });
    fireEvent.change(field, { target: { value: "" } });
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    fireEvent.blur(field);
    expect(field).toHaveValue(null);
  });

  test("follows a value changed from elsewhere", () => {
    const { field } = setup();
    fireEvent.change(field, { target: { value: "12" } });
    fireEvent.click(screen.getByText("Set 7"));
    expect(field).toHaveValue(7);
  });
});
