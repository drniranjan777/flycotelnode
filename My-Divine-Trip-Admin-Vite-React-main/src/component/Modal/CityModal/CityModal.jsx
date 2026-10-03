import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Button, FormControlLabel } from '@mui/material';
import { IoAddSharp } from "react-icons/io5";
import * as style from './CityModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";

const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    code: Yup.string().required('City Code is required'),
    image: Yup.mixed().notRequired(),
    isPopularDestinations: Yup.boolean(),
});

const CityModal = ({ onSuccess }) => {
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const initialValues = {
        name: '',
        code: '',
        image: null,
        isPopularDestinations: false,
    };

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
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

            // Prepare JSON data
            const jsonData = {
                name: values.name,
                code: values.code,
                isPopularDestinations: values.isPopularDestinations,
                image: imageUrl?imageUrl:""
            };

            // Send JSON data
            await axiosInstance.post('/citys', jsonData, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            resetForm();
            handleClose();
            if (onSuccess) {
                onSuccess();
            }
            toast.success("Update successful");

        } catch (error) {
            console.error('Error submitting form:', error);
            toast.error('Failed to submit form');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <Button sx={{ textTransform: "none" }} onClick={handleOpen} className={style.addButtoun}>
                <IoAddSharp className={style.addIcon} /> <p>Add City</p>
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
                                <div style={{ marginTop: '16px' }}>
                                    <Field
                                        as={TextField}
                                        name="code"
                                        label="City Code"
                                        fullWidth
                                        error={touched.code && !!errors.code}
                                        helperText={<ErrorMessage name="code" />}
                                    />
                                </div>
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
                                <div style={{ marginTop: '16px' }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={values.isPopularDestinations}
                                                onChange={(e) => setFieldValue('isPopularDestinations', e.target.checked)}
                                                name="isPopularDestinations"
                                                color="primary"
                                            />
                                        }
                                        label="Is Popular Destination"
                                    />
                                </div>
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

export default CityModal;