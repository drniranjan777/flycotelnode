import * as yup from "yup";

export function validation(value) {
  return yup.object().shape({
    email: yup.string().required("Email is required"),
    name: value ? yup.string().required("Name is required") : null,
    password: yup.string().required("Password is required"),
    confirm_password: value
      ? yup
          .string()
          .oneOf(
            [yup.ref("password"), null],
            "Both password need to be the same"
          )
          .required("Confirm Password is required")
      : null,
  });
}
