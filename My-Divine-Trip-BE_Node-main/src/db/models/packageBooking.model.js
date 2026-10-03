module.exports = (sequelize, DataTypes) => {
	const packageBooking = sequelize.define('package_booking', {
		id: {
			type: DataTypes.INTEGER,
			allowNull: false,
			primaryKey: true,
			autoIncrement: true,
		},
		packageId: {
			type: DataTypes.INTEGER,
			allowNull: false,
			references: { model: 'package', key: 'id' },
		},
		userId: {
			type: DataTypes.INTEGER,
			allowNull: false,
		},
        child: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0,
        },
        adult: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0,
        },
        infant: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0,
        },
        start_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        end_date: {
            type: DataTypes.DATE,
            allowNull: false,
        },
		flightBookingId: {
			type: DataTypes.INTEGER, // ID of the flight booking table
			allowNull: true,
		},
		hotelIds: {
			type: DataTypes.ARRAY(DataTypes.INTEGER),
			allowNull: false,
		},
		cabIds: {
			type: DataTypes.ARRAY(DataTypes.INTEGER),
			allowNull: false,
		},
		paymentId: {
			type: DataTypes.STRING, // Razorpay Payment ID
			allowNull: false,
		},
		paymentDetails: {
			type: DataTypes.JSON, // Store payment metadata
			allowNull: false,
		},
		totalAmount: {
			type: DataTypes.FLOAT,
			allowNull: false,
		},
		status: {
			type: DataTypes.STRING,
			defaultValue: 'pending', // confirmed, pending, failed
		},
		created_date_time: {
			type: DataTypes.DATE,
			defaultValue: DataTypes.NOW,
		},
		modified_date_time: {
			type: DataTypes.DATE,
			defaultValue: DataTypes.NOW,
		},
	},{
		timestamps: false,
	});
	return packageBooking;
};
