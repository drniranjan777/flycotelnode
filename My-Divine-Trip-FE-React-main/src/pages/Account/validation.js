import * as yup from "yup";

export function validation() {
  return yup.object().shape({
    email: yup.string().required("Email is required"),
    name: yup.string().required("Name is required"),
    password: yup.string().min(8, "Use at least 8 characters"),
    dob: yup.string(),
    address: yup.string(),
  });
}
