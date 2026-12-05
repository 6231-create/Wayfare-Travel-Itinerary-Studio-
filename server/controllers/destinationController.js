import Destination from '../models/Destination.js';
import Package from '../models/Package.js';

export const getDestinations = async (req, res, next) => {
  try {
    const { search = '', category = '', featured = '' } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: regex },
        { country: regex },
        { region: regex },
        { bestSeason: regex },
        { description: regex },
      ];
    }

    const [destinations, packageCounts] = await Promise.all([
      Destination.find(filter).sort({ featured: -1, createdAt: -1 }),
      Package.aggregate([
        { $match: { status: 'published' } },
        { $group: { _id: '$destinationId', count: { $sum: 1 }, minPrice: { $min: '$price' } } },
      ]),
    ]);

    const countMap = new Map(packageCounts.map((item) => [String(item._id), item]));
    const enriched = destinations.map((d) => {
      const stats = countMap.get(String(d._id));
      return {
        ...d.toObject(),
        packagesCount: stats?.count || 0,
        startingPrice: stats?.minPrice || null,
      };
    });

    res.json({ destinations: enriched });
  } catch (error) {
    next(error);
  }
};

export const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({ message: 'Destination not found.' });
    }

    const packages = await Package.find({ destinationId: destination._id, status: 'published' })
      .populate('providerId', 'name agencyName')
      .sort({ price: 1 });

    res.json({ destination, packages });
  } catch (error) {
    next(error);
  }
};

export const createDestination = async (req, res, next) => {
  try {
    const {
      name,
      country,
      region,
      description,
      images,
      category,
      bestSeason,
      highlights,
      averageBudgetLabel,
      featured,
    } = req.body;

    if (!name || !country || !description || !bestSeason) {
      return res.status(400).json({ message: 'Name, country, description, and best season are required.' });
    }

    const normalizeList = (val) =>
      Array.isArray(val)
        ? val.map((x) => String(x).trim()).filter(Boolean)
        : String(val || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);

    const destination = await Destination.create({
      name: name.trim(),
      country: country.trim(),
      region: region?.trim() || '',
      description: description.trim(),
      images: normalizeList(images),
      category: category || 'Coastal',
      bestSeason: bestSeason.trim(),
      highlights: normalizeList(highlights),
      averageBudgetLabel: averageBudgetLabel?.trim() || '₹35,000 - ₹75,000',
      featured: Boolean(featured),
      createdBy: req.user._id,
    });

    res.status(201).json({ message: 'Destination created successfully.', destination });
  } catch (error) {
    next(error);
  }
};

export const updateDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({ message: 'Destination not found.' });
    }

    const fields = ['name', 'country', 'region', 'description', 'category', 'bestSeason', 'averageBudgetLabel', 'featured'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) destination[f] = req.body[f];
    });
    if (req.body.images !== undefined) {
      destination.images = Array.isArray(req.body.images)
        ? req.body.images.map((x) => String(x).trim()).filter(Boolean)
        : String(req.body.images).split(',').map((x) => x.trim()).filter(Boolean);
    }
    if (req.body.highlights !== undefined) {
      destination.highlights = Array.isArray(req.body.highlights)
        ? req.body.highlights.map((x) => String(x).trim()).filter(Boolean)
        : String(req.body.highlights).split(',').map((x) => x.trim()).filter(Boolean);
    }

    await destination.save();
    res.json({ message: 'Destination updated.', destination });
  } catch (error) {
    next(error);
  }
};

export const deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({ message: 'Destination not found.' });
    }
    await destination.deleteOne();
    res.json({ message: 'Destination deleted.' });
  } catch (error) {
    next(error);
  }
};
