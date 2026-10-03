import React, { useState } from "react";
import { Select } from "antd";

const { Option } = Select;

export default function AntdSelect(props) {
  const { labelName, options, placeholder, ...rest } = props;
  // const formattedOptions = options.map(option => ({
  //     value: option.value,
  //     label: `${option.label} - ${option.location}`, // Combine here
  //   }));
  return (
    <>
      <label className="form-label">{labelName}</label>
      <Select
        {...rest}
        showSearch
        style={{
          width: 200,
        }}
        placeholder={placeholder}
        optionFilterProp="children"
        filterOption={(input, option) =>
          option.children.toLowerCase().includes(input.toLowerCase())
        }
        filterSort={(optionA, optionB) =>
          (optionA?.label ?? "")
            .toLowerCase()
            .localeCompare((optionB?.label ?? "").toLowerCase())
        }
        options={options}
      />
    </>
  );
}
