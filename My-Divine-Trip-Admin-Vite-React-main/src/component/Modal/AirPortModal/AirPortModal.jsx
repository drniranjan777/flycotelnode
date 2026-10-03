import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Button, FormControlLabel } from '@mui/material';
import { IoAddSharp } from "react-icons/io5";
import * as style from './AirPortModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';

const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    address: Yup.string().required('Address is required'),
    cities: Yup.array().min(1, 'At least one city is required').required('Cities are required'),
});

const AirportModal = ({ onSuccess, cityData }) => {
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const initialValues = {
        name: '',
        address: '',
        cities: [],
    };

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
        try {
            const jsonData = {
                name: values.name,
                address: values.address,
                cityIds: values.cities,
            };

            await axiosInstance.post('/air', jsonData, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            resetForm();
            handleClose();
            if (onSuccess) {
                onSuccess();
            }
            toast.success("Airport added successfully");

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
                <IoAddSharp className={style.addIcon} /> <p>Add Airport</p>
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
                                        name="address"
                                        label="Address"
                                        fullWidth
                                        error={touched.address && !!errors.address}
                                        helperText={<ErrorMessage name="address" />}
                                    />
                                </div>
                                <div style={{ marginTop: '16px' }}>
                                    <Autocomplete
                                        multiple
                                        size='small'
                                        options={cityData}
                                        getOptionLabel={(option) => option.name}
                                        onChange={(event, newValue) => setFieldValue("cities", newValue.map(city => city.id))}
                                        disableCloseOnSelect
                                        renderOption={(props, option, { selected }) => (
                                            <li {...props}>
                                                <Checkbox
                                                    icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                                                    checkedIcon={<CheckBoxIcon fontSize="small" />}
                                                    style={{ marginRight: 8 }}
                                                    checked={selected}
                                                />
                                                {option.name}
                                            </li>
                                        )}
                                        renderInput={(params) => (
                                            <TextField {...params} label="Cities" placeholder="Select cities" />
                                        )}
                                    />
                                    {touched.cities && !!errors.cities && (
                                        <div className={style.errorText}>
                                            <ErrorMessage name="cities" />
                                        </div>
                                    )}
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

export default AirportModal;
