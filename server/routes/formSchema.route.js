const express = require("express");
const Student = require("../schemas/Student");
const Staff = require("../schemas/Staff");
const Parents = require("../schemas/Parents");
const Department = require("../schemas/Department");
const { authenticate, authorizeRoles } = require("../middleware/auth");

const router = express.Router();
const entities = [
    { key: "students", label: "Student", endpoint: "/students", model: Student },
    { key: "staff", label: "Staff", endpoint: "/staff", model: Staff },
    { key: "parents", label: "Parent", endpoint: "/parents", model: Parents },
    { key: "department", label: "Department", endpoint: "/department", model: Department }
];

router.get(
    "/forms/schema",
    authenticate,
    authorizeRoles("admin", "staff", "student"),
    (req, res) => {
        const permittedEntitiesByRole = {
            admin: entities,
            staff: entities.filter(({ key }) => ["students", "parents", "staff"].includes(key)),
            student: entities.filter(({ key }) => ["students", "parents"].includes(key))
        };
        const permittedEntities = permittedEntitiesByRole[req.authUser.role];
        const schemaMetadata = permittedEntities.map(({ key, label, endpoint, model }) => ({
            key,
            label,
            endpoint,
            fields: Object.entries(model.schema.paths)
                .filter(([name, path]) => (
                    name !== "_id"
                    && name !== "__v"
                    && path.options.select !== false
                ))
                .map(([name, path]) => ({
                    name,
                    type: path.instance,
                    required: Boolean(path.isRequired),
                    unique: Boolean(path.options.unique),
                    ref: path.options.ref || null
                }))
        }));

        return res.json({ entities: schemaMetadata });
    }
);

module.exports = router;
