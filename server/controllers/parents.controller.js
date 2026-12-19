
const Parents = require('../schemas/Parents');

exports.createParents = async (req, res) => {
    try {
        const parent = await Parents.create(req.body);
        res.status(201).json(parent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.getParents = async (req, res) => {
    try {
        const parents = await Parents.find();
        res.json(parents);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getParentsById = async (req, res) => {
    try {
        const parent = await Parents.findById(req.params.id);

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json(parent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.updateParents = async (req, res) => {
    try {
        const parent = await Parents.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json(parent);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.deleteParents = async (req, res) => {
    try {
        const parent = await Parents.findByIdAndDelete(req.params.id);

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json({ message: 'Parent deleted' });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
