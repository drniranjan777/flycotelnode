import React, { useState } from "react";
import { decodeQueryData, logger } from "../../utils";
import { travellersDetailsService } from "../../Services/index.services";
import { useLocation } from "react-router-dom";

export default function TravellersDetails({
  setFormData,
  formData,
  params,
  handleSubmit,
}) {
  const handleChange = (e, type, index, field) => {
    const updatedData = [...formData[type]];
    updatedData[index][field] = e.target.value;
    setFormData({ ...formData, [type]: updatedData });
  };

  const renderFields = (type, count) =>
    Array.from({ length: type === "adults" ? count - 1 : count }).map(
      (_, index) => (
        <div key={index} className="row mb-2">
          <div className="col-md-3 mt-3 mt-md-0 fs-14 ">
            <label className="fld_label">First name</label>
<input
              type="text"
              placeholder="First Name"
              value={formData[type][index].firstName}
              onChange={(e) => handleChange(e, type, index, "firstName")}
              required
            />
          </div>
          <div className="col-md-3 mt-3 mt-md-0 fs-14 ">
            <label className="fld_label">Last name</label>
<input
              type="text"
              placeholder="Last Name"
              value={formData[type][index].lastName}
              onChange={(e) => handleChange(e, type, index, "lastName")}
              required
            />
          </div>

          <div className="col-md-3 mt-3 mt-md-0 fs-14 ">
            <label className="fld_label">Gender</label>
<select
              value={formData[type][index].gender}
              onChange={(e) => handleChange(e, type, index, "gender")}
              required
            >
              <option value="">Select Gender</option>
              <option value="1">Male</option>
              <option value="2">Female</option>
              <option value="3">Other</option>
            </select>
          </div>
          <div className="col-md-3 mt-3 mt-md-0 fs-14 ">
            <label className="fld_label">Date of birth</label>
<input
              type="date"
              value={formData[type][index].dob}
              onChange={(e) => handleChange(e, type, index, "dob")}
              required
            />
          </div>
        </div>
      )
    );

  return (
    <>
      {" "}
      <form handleSubmit={handleSubmit}>
        {parseFloat(params?.adult) > 1 ? (
          <>
            {" "}
            <h5>Adults</h5>
            {renderFields("adults", parseFloat(params?.adult))}
          </>
        ) : (
          ""
        )}
        {parseFloat(params?.child) > 0 ? (
          <>
            {" "}
            <h5>Children</h5>
            {renderFields("children", parseFloat(params?.child))}
          </>
        ) : (
          ""
        )}
        {parseFloat(params?.infants) > 0 ? (
          <>
            {" "}
            <h5>Infants</h5>
            {renderFields("infants", parseFloat(params?.infants))}
          </>
        ) : (
          ""
        )}

        {/* <div className="text-center mt-3">
          <button className="btn btn_uni2 me-3 btnText" type="submit">
            Add
          </button>
        </div> */}
      </form>
    </>
  );
}
