import React from "react";
import "react-date-range/dist/styles.css"; // main css file
import "react-date-range/dist/theme/default.css"; // theme css file
import { DatePicker } from "antd";
import moment from "moment/moment";

const { RangePicker } = DatePicker;

export default function DateRangePicker(props) {
  const { labelName, ...rest } = props;

  // const handleRangeChange = (dates, dateStrings) => {
  //   console.log("Selected Dates:", dates);
  //   console.log("Formatted Dates:", dateStrings);
  // };
  const disabledDate = (current) => {
    return current && current < moment().startOf("day"); // Disable dates before today
  };

  return (
    <>
      <label className="form-label">{labelName}</label>
      <div className="position-relative h-100">
        <RangePicker
          className="from-control input h-100"
          format={"DD/MM/YYYY"}
          {...rest}
          // onChange={handleRangeChange}
          disabledDate={disabledDate}
        />
      </div>
    </>
  );
}
