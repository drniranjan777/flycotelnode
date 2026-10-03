import { Form } from "antd";
// import { useField } from "formik";

function Input({
  formItemClass = "",
  icon,
  label_name,
  name,
  setFieldValue,
  addonAfter,
  ...rest
}) {
  // const [field, meta] = useField(name);
  // const config = { ...field, ...rest };

  // if (meta && meta.touched && meta.error) {
  //   config.error = true;
  //   config.helperText = meta.error;
  // }

  return (
    <>
      <label className="form-label">{label_name}</label>
      <Form.Item
        className={`mb-0 ${formItemClass} input`}
        // help={meta.error && meta?.error && meta?.touched ? meta.error : ""}
        // validateStatus={config.error ? "error" : "success"}
      >
        {/* {icon && icon} */}
        {/* {icon} */}
        <input type="text" {...rest} />
        <span className="position-absolute icn">{icon}</span>
      </Form.Item>
    </>
  );
}

export default Input;
