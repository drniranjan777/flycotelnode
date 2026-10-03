import React, { useState, useEffect } from 'react';
import { Button, Dialog, DialogContent} from '@mui/material';
import * as style from './PackageModal.module.css';
import axiosInstance from '../../../axios/axios';
import { toast } from "react-toastify";

const DeletePackageModal = ({ isOpen, onClose, onSuccess, initialValues }) => {

    const [formData, setFormData] = useState({
        id: '',
    });

    useEffect(() => {
        if (initialValues) {
            setFormData({
                id: initialValues.id,
            });
        }
    }, [initialValues]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            await axiosInstance.delete(`/package/${formData.id}`);

            if (onSuccess) {
                onSuccess();
            }
            toast.success("Deleted successful");
            if (onClose) {
                onClose();
            }
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    };

    return (
        <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="md">
            <div>
                <DialogContent>
                    <form className={style.form} onSubmit={handleSubmit}>
                        <h1>Are you sure you want to delete this package ?</h1>
                    
                            <Button type="submit" className={style.submitButton} style={{ marginTop: '16px' }}>
                                Submit
                            </Button>
                            &nbsp;&nbsp;&nbsp;                        
                            <Button type="button" onClick={onClose} className={style.submitButton} style={{ marginTop: '16px', background: "red !important" }}>
                                Close
                            </Button>
                        

                    </form>
                </DialogContent>
            </div>
        </Dialog>
    );
};

export default DeletePackageModal;
