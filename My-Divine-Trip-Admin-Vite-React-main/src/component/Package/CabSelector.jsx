import React, { useState, useEffect } from "react";
import { Autocomplete, TextField, Checkbox } from "@mui/material";

const CabSelector = ({ cabs, preselectedCabs = [], onSelectionChange }) => {
    const [cabDetails, setCabDetails] = useState([]);

    // Initialize preselected cabs
    useEffect(() => {
        const initializedCabs = preselectedCabs
            .map((cab) => {
                const matchedCab = cabs.find((c) => c.id === cab.cabId);
                if (!matchedCab) return null; // Skip invalid cabs
                return {
                    cabId: matchedCab.id,
                    name: matchedCab.name,
                    price: cab.price || "",
                };
            })
            .filter(Boolean); // Remove null values
        setCabDetails(initializedCabs);
    }, [cabs, preselectedCabs]);

    // Handle selection change
    const handleCabsChange = (event, newCabs) => {
        const updatedCabDetails = newCabs.map((cab) => ({
            cabId: cab.id,
            name: cab.name,
            price: cabDetails.find((c) => c.cabId === cab.id)?.price || "",
        }));

        setCabDetails(updatedCabDetails);
        onSelectionChange(updatedCabDetails);
    };

    // Handle price change
    const handlePriceChange = (cabId, price) => {
        const updatedDetails = cabDetails.map((cab) =>
            cab.cabId === cabId ? { ...cab, price } : cab
        );
        setCabDetails(updatedDetails);
        onSelectionChange(updatedDetails);
    };

    return (
        <div>
            {/* Cab Selection */}
            <Autocomplete
                multiple
                size="small"
                sx={{ "flex": 1, "width": "auto", "min-width" : 500}}
                options={cabs}
                getOptionLabel={(option) => option.name}
                value={cabs.filter((cab) => cabDetails.some((cd) => cd.cabId === cab.id))}
                onChange={handleCabsChange}
                renderOption={(props, option, { selected }) => (
                    <li {...props}>
                        <Checkbox checked={selected} />
                        {option.name}
                    </li>
                )}
                renderInput={(params) => (
                    <TextField {...params} label="Select Cabs" placeholder="Choose..." />
                )}
            />

            {/* Selected Cabs with Price Input */}
            {cabDetails.length > 0 && (
                <div style={{ marginTop: 20 }}>
                    <h4>Selected Cabs</h4>
                    {cabDetails.map((cab) => (
                        <div key={cab.cabId} style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
                            <span style={{ flex: 1 }}>{cab.name}</span>
                            <TextField
                                type="number"
                                size="small"
                                placeholder="Enter Price"
                                value={cab.price}
                                onChange={(e) => handlePriceChange(cab.cabId, e.target.value)}
                                style={{ width: 100 }}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CabSelector;
