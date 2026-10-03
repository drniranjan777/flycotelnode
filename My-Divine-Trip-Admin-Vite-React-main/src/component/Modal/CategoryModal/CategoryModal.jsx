import React, { useState } from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { Button } from '@mui/material';
import { IoAddSharp } from "react-icons/io5";
import * as style from './CategoryModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";
// Validation schema using Yup
const validationSchema = Yup.object().shape({
    name: Yup.string().required('Name is required')
});

const CategoryModal = ({onSuccess}) => {
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const initialValues = {
        name: ''
    };

    const onSubmit = async (values, { setSubmitting, resetForm }) => {
        try {
            await axiosInstance.post('/category', values);
            resetForm();
            handleClose();
            if(onSuccess){
                onSuccess();
            }
            toast.success("Added successfull");

        } catch (error) {
            console.error('Error submitting form:', error);
        } finally {
            setSubmitting(false);
        }
    };


    return (
        <div>
            <Button sx={{ textTransform: "none" }} onClick={handleOpen} className={style.addButtoun}>
                <IoAddSharp className={style.addIcon} /> <p>Add Category</p>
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
                        {({ errors, touched }) => (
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

export default CategoryModal;
