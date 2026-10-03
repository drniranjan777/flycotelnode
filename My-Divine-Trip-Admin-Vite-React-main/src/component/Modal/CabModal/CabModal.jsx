import React, { useEffect, useState } from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
// import TextField from '@mui/material/TextField';
import {
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
} from "@mui/material";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Button, Autocomplete } from '@mui/material';
import { IoAddSharp } from "react-icons/io5";
import * as style from './CabModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";
import { FieldArray } from 'formik';

// Validation schema using Yup
const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    // type: Yup.string().required('Type is required'),
    // seats: Yup.number().typeError('Seats must be a number').required('Seats are required'),
    image: Yup.mixed().notRequired(),
    // description: Yup.object().test(
    //     'allStringsNonEmpty',
    //     'All descriptions are required',
    //     (obj) => obj && Object.values(obj).every(val => val.trim() !== '')
    // ),
});

const cabOptions = {
    sedan: { label: "Sedan", seats: 4 },
    suv: { label: "SUV", seats: 7 },
    tempo: { label: "Tempo", seats: 9 }
};

const CabModal = ({ onSuccess }) => {
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const initialValues = {
        name: '',
        type: '',
        seats: '',
        image: null,
        // description: {
        //     "0": ""
        // }
    };

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
        // console.log(values,'val')
        try {
            let imageUrl = null;
            if (values.image) {
                // Upload the image to the upload API
                const uploadFormData = new FormData();
                uploadFormData.append('file', values.image);

                const uploadResponse = await axiosInstance.post('/upload', uploadFormData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                });

                imageUrl = uploadResponse.upload.fileUrl;
            }
            const jsonData = {
                name: values.name,
                type: values.cab_type.label.toLowerCase(),
                seats: values.cab_type.seats,
                image: imageUrl ? imageUrl : "",
                // description: JSON.stringify(values.description)
            };

            await axiosInstance.post('/cabs', jsonData);

            resetForm();
            handleClose();
            onSuccess();
            toast.success("Cab added successfully");
        } catch (error) {
            console.error('Error submitting form:', error);
        } finally {
            setSubmitting(false);
        }
    };


    return (
        <div>
            <Button sx={{ textTransform: "none" }} onClick={handleOpen} className={style.addButtoun}>
                <IoAddSharp className={style.addIcon} /> <p>Add Cab</p>
            </Button>

            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-form-title"
                aria-describedby="modal-form-description"
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 400,
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 4,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                    }}
                >
                    <Formik
                        initialValues={initialValues}
                        validationSchema={validationSchema}
                        onSubmit={onSubmit}
                    >
                        {({ errors, touched, values, setFieldValue }) => (
                            <Form>
                                <div>
                                    <Field
                                        as={TextField}
                                        name="name"
                                        label="Name"
                                        fullWidth
                                        error={touched.name && !!errors.name}
                                        helperText={<ErrorMessage name="name" />}
                                    />
                                </div>
                                {/* <div style={{ marginTop: '16px' }}> */}
                                {/* <Field
                                        as={TextField}
                                        name="type"
                                        label="Cab Type"
                                        fullWidth
                                        error={touched.type && !!errors.type}
                                        helperText={<ErrorMessage name="type" />}
                                    /> */}
                                {/* <Field 
                                        as="select"
                                        name="cab_type"
                                        fullWidth
                                        error={touched.cab_type && !!errors.cab_type}
                                        helperText={<ErrorMessage name="cab_type" />}
                                    > */}
                                {/* <option value="">Select Cab Type</option>
                                        <option value="sedan">Sedan</option>
                                        <option value="suv">SUV</option>
                                        <option value="mango">Tempo/Traveller</option> */}
                                {/* <option value="">Select Cab Type</option>
                                        <option value='{"type":"sedan","seats":4}'>Sedan (4 seats)</option>
                                        <option value='{"type":"suv","seats":7}'>SUV (7 seats)</option>
                                        <option value='{"type":"tempo","seats":12}'>Tempo/Traveller (12 seats)</option> */}
                                {/* </Field> */}
                                {/* </div> */}
                                <div style={{ marginTop: "16px" }}>
                                    <FormControl fullWidth  >
                                        <InputLabel id="cab-type-label">Select cab type</InputLabel>
                                        <Field
                                            as={Select}
                                            name="cab_type"
                                            labelId="cab-type-label"
                                            label="Select cab type"
                                            fullWidth
                                        >
                                            <MenuItem value="">Select a cab type</MenuItem>
                                            {/* <MenuItem value="sedan">Sedan</MenuItem>
                                        <MenuItem value="suv">SUV</MenuItem>
                                        <MenuItem value="tempo">Tempo</MenuItem> */}
                                            {Object.entries(cabOptions).map(([key, option]) => (
                                                <MenuItem key={key} value={option}>
                                                    {option.label} ({option.seats} seats)
                                                </MenuItem>
                                            ))}
                                        </Field>

                                    </FormControl>
                                </div>

                                {/* <Field
                                        as={TextField}
                                        name="seats"
                                        label="Seats"
                                        fullWidth
                                        // error={touched.seats && !!errors.seats}
                                        // helperText={<ErrorMessage name="seats" />}
                                /> */}


                                {/* <div style={{ marginTop: '16px' }}>
                                    <Field
                                        as={TextField}
                                        name="seats"
                                        label="Seats"
                                        fullWidth
                                        error={touched.seats && !!errors.seats}
                                        helperText={<ErrorMessage name="seats" />}
                                    />
                                </div> */}
                                <div style={{ marginTop: '16px' }}>
                                    <input
                                        id="image"
                                        name="image"
                                        type="file"
                                        onChange={(event) => {
                                            setFieldValue("image", event.currentTarget.files[0]);
                                        }}
                                        className={style.fileInput}
                                    />
                                    {touched.image && !!errors.image && (
                                        <div className={style.errorText}>
                                            <ErrorMessage name="image" />
                                        </div>
                                    )}
                                </div>
                                <div style={{ marginTop: '24px' }}>
                                    <p><strong>Description</strong></p>
                                    <FieldArray name="description">
                                        {({ push, remove }) => (
                                            <>
                                                {(values.description == null ? [] : (values.description ?? "").split(',')).map((_, index) => (
                                                    <div key={index} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                                                        <Field
                                                            as={TextField}
                                                            name={`description[${index}]`}
                                                            label={`Description ${index + 1}`}
                                                            fullWidth
                                                            error={touched.description?.[index] && !!errors.description?.[index]}
                                                            helperText={<ErrorMessage name={`description[${index}]`} />}
                                                        />
                                                        {index > 0 && (
                                                            <Button onClick={() => remove(index)} variant="outlined">Delete</Button>
                                                        )}
                                                        {index === values.description.length - 1 && (
                                                            <Button onClick={() => push('')} variant="contained">Add</Button>
                                                        )}
                                                    </div>
                                                ))}
                                            </>
                                        )}
                                    </FieldArray>
                                </div>
                                {(values.description == null ? [] : (values.description ?? "").split(',')).map(([key, val], index) => (
                                    <div key={key} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                        <Field
                                            as={TextField}
                                            name={`description.${key}`}
                                            label={`Description ${parseInt(key) + 1}`}
                                            fullWidth
                                            onChange={(e) => setFieldValue(`description.${key}`, e.target.value)}
                                        />
                                        {index !== 0 && (
                                            <Button
                                                variant="outlined"
                                                onClick={() => {
                                                    const updatedDesc = { ...values.description };
                                                    delete updatedDesc[key];
                                                    setFieldValue('description', updatedDesc);
                                                }}
                                            >
                                                Delete
                                            </Button>
                                        )}
                                        {index === Object.keys(values.description).length - 1 && (
                                            <Button
                                                variant="contained"
                                                onClick={() => {
                                                    const newKey = String(Object.keys(values.description).length);
                                                    setFieldValue('description', {
                                                        ...values.description,
                                                        [newKey]: ''
                                                    });
                                                }}
                                            >
                                            Add
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="submit"
                                    className={style.submitButton}
                                    style={{ marginTop: '16px' }}
                                >
                                    Submit
                                </button>
                            </Form>
                        )}
                    </Formik>
                </Box>
            </Modal>
        </div>
    );
};

export default CabModal;
