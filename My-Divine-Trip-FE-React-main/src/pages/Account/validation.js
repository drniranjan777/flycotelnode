import * as yup from "yup";

export function validation() {
  return yup.object().shape({
    photo: yup.string().required("Profile picture is required"),
    email: yup.string().required("Email is required"),
    name: yup.string().required("Name is required"),
    password: yup.string().required("Password is required"),
    dob: yup.string().required("Date of birth is required"),
    address: yup.string().required("Address is required"),
  });
}
