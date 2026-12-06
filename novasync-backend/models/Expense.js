import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
    description: { 
        type: String, 
        required: true 
    },
    // Integer paise when schemaVersion >= 2; rupee decimals in older documents.
    amount: { 
        type: Number, 
        required: true,
        min: 0.01
    },
    schemaVersion: {
        type: Number
    },
    paidBy: { 
        type: String, 
        required: true 
    },
    groupId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Group',
        required: true,
        index: true
    },
    splitType: { 
        type: String, 
        enum: ['equal', 'value', 'percentage'],
        default: 'equal'
    },
    // For equal splits: who shares the cost. Empty = everyone in the group.
    participants: {
        type: [String],
        default: []
    },
    splitDetails: { 
        type: Map,
        of: Number 
    },
    date: {
        type: Date,
        default: Date.now
    },
    tags: {
        type: [String],
        default: []
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

export default mongoose.model('Expense',expenseSchema);