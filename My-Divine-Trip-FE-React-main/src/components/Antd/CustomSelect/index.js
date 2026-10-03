import { Select } from "antd";
import React, { useState } from "react";
import { useEffect } from "react";

export default function CustomSelect({
  defaultValue,
  selectedName,
  arrayOfData,
  initalvalue,
  name = false,
  ...rest
}) {
  const [value, setValue] = useState();

  const onChange = (val) => {
    let filterValue;
    if (name) {
      filterValue = arrayOfData?.find(
        (item) => item?.label === val || item?.value === val
      );
    } else {
      filterValue = arrayOfData?.find(
        (item) => (item?.name && item?.name === val) || item?.value === val
      );
    }
    if (filterValue) {
      if (filterValue?.name) {
        setValue(filterValue?.name);
      } else {
        setValue(filterValue?.label);
      }
    }
  };

  useEffect(() => {
    if(initalvalue) {
    onChange(initalvalue);
    }
  }, [initalvalue]);

  useEffect(() => {
    if (value) {
      selectedName(value);
    }
  }, [value]);

  return (
    <>
      <Select
        {...rest}
        defaultValue={defaultValue}
        className="w-100"
        size="middle"
        showSearch
        value={value}
        optionFilterProp="name"
        onChange={onChange}
        filterSort={(optionA, optionB) => {
          (optionA?.name ?? "")
            .toLowerCase()
            .localeCompare((optionB?.name ?? "").toLowerCase());
        }}
        options={arrayOfData}
      />
    </>
  );
}
