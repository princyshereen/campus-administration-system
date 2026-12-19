const express = require("express");
const Student = require("../schemas/Student");
const Staff = require("../schemas/Staff");
const Parents = require("../schemas/Parents");
const Department = require("../schemas/Department");

const router = express.Router();
const entities = [
    { key: "students", label: "Student", endpoint: "/students", model: Student },
    { key: "staff", label: "Staff", endpoint: "/staff", model: Staff },
    { key: "parents", label: "Parent", endpoint: "/parents", model: Parents },
    { key: "department", label: "Department", endpoint: "/department", model: Department }
];

router.get("/forms/schema", (_req, res) => {
    const schemaMetadata = entities.map(({ key, label, endpoint, model }) => ({
        key,
        label,
        endpoint,
        fields: Object.entries(model.schema.paths)
            .filter(([name]) => name !== "_id" && name !== "__v")
            .map(([name, path]) => ({
                name,
                type: path.instance,
                required: Boolean(path.isRequired),
                unique: Boolean(path.options.unique),
                ref: path.options.ref || null
            }))
    }));

    res.json({ entities: schemaMetadata });
});

module.exports = router;
