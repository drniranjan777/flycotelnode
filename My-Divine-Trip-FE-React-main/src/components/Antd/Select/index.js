import React, { useState } from "react";
import { Form } from "react-bootstrap";
import Select from "react-select";

export default function ReactSelect(props) {
  const { labelName, arrayOfData } = props;

  const [selectedOption, setSelectedOption] = useState(null);
  return (
    <>
      <Form.Label>{labelName}</Form.Label>
      <Select
        defaultValue={selectedOption}
        onChange={setSelectedOption}
        options={arrayOfData}
      />
    </>
  );
}
