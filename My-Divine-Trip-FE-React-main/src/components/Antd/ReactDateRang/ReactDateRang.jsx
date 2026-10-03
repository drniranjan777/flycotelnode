import { useEffect, useRef, useState } from "react";
import "react-date-range/dist/styles.css"; // main css file
import "react-date-range/dist/theme/default.css"; // theme css file
import { format } from "date-fns/format";
import { DatePicker } from "antd";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

export default function ReactDateRang(props) {
  const { labelName } = props;
  // const [calendar, setCalendar] = useState("");
  const [open, setOpen] = useState(false);

  const refOne = useRef(null);

  useEffect(() => {
    // setCalendar(format(new Date(), "MM/dd/yyyy"));
    document.addEventListener("keydown", hideOnEscape, true);
    document.addEventListener("click", hideOnClickOutside, true);
  }, []);

  const hideOnEscape = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const hideOnClickOutside = (e) => {
    if (refOne.current && !refOne.current.contains(e.target)) {
      setOpen(false);
    }
  };

  const [state, setState] = useState([
    {
      startDate: "",
      endDate: "",
      key: "selection",
    },
  ]);

  const x = state && state[0] && state[0].endDate;
  const startDate = "";
  const endDate = x ? format(x, "MM/dd/yyyy") : "";

  const handleRangeChange = (dates, dateStrings) => {
    console.log("Selected Dates:", dates);
    console.log("Formatted Dates:", dateStrings);
  };

  return (
    <>
      <label className="form-label">{labelName}</label>
      <div className="position-relative h-100">
        {/* <input
          value={startDate + "-" + endDate}
          className="from-control input"
          readOnly
          onClick={() => setOpen((open) => !open)}
        /> */}
        <RangePicker
          className="from-control input h-100"
          format={"DD/MM/YYYY"}
          onChange={handleRangeChange}
        />

        <div
          ref={refOne}
          className="position-absolute"
          style={{ top: "46px", right: "0px", zIndex: "8" }}
        >
          {open && (
            // <DateRange
            //   editableDateInputs={true}
            //   months={2}
            //   direction="horizontal"
            //   preventSnapRefocus={true}
            //   onChange={(item) => setState([item.selection])}
            //   // onChange={(item) => console.log("hereee", item)}
            //   moveRangeOnFirstSelection={false}
            //   ranges={state}
            //   // onChange={handleselect}
            // />
            <RangePicker
              defaultValue={[
                dayjs("2015/01/01", "YYYY/MM/DD"),
                dayjs("2015/01/01", "YYYY/MM/DD"),
              ]}
              format={"YYYY/MM/DD"}
            />
          )}
        </div>

        {/* <div ref={refOne} className='position-absolute' style={{ top: "24px", zIndex: "8" }}>
                    {
                        open
                        &&
                        <Calendar
                            date={new Date()}
                            onChange={handleselect}
                        />
                    }
                </div> */}
      </div>
    </>
  );
}
