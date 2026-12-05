import Package from '../models/Package.js';
import Destination from '../models/Destination.js';
import Review from '../models/Review.js';

export const getPackages = async (req, res, next) => {
  try {
    const {
      search = '',
      destinationId = '',
      category = '',
      maxPrice = '',
      sort = 'popular',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = { status: 'published' };
    if (destinationId) filter.destinationId = destinationId;
    if (category) filter.category = category;
    if (maxPrice && Number(maxPrice) > 0) {
      filter.price = { $lte: Number(maxPrice) };
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchingDest = await Destination.find({
        $or: [{ name: regex }, { country: regex }],
      }).select('_id');
      const destIds = matchingDest.map((d) => d._id);

      filter.$or = [
        { title: regex },
        { summary: regex },
        { inclusions: regex },
        ...(destIds.length ? [{ destinationId: { $in: destIds } }] : []),
      ];
    }

    const sortOptions = {
      popular: { reviewsCount: -1, ratingAverage: -1, createdAt: -1 },
      price_low: { price: 1 },
      price_high: { price: -1 },
      newest: { createdAt: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(30, Math.max(1, parseInt(limit, 10) || 9));

    const categoryBase = { ...filter };
    delete categoryBase.category;

    const [packages, total, categoryDocs] = await Promise.all([
      Package.find(filter)
        .populate('destinationId', 'name country category bestSeason images')
        .populate('providerId', 'name agencyName')
        .sort(sortOptions[sort] || sortOptions.popular)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Package.countDocuments(filter),
      Package.find(categoryBase).select('category'),
    ]);

    const categoryCounts = {};
    categoryDocs.forEach((doc) => {
      categoryCounts[doc.category] = (categoryCounts[doc.category] || 0) + 1;
    });

    res.json({
      packages,
      facets: { categoryCounts, totalBase: categoryDocs.length },
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProviderPackages = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { providerId: req.user._id };
    const packages = await Package.find(filter)
      .populate('destinationId', 'name country')
      .sort({ createdAt: -1 });
    res.json({ packages });
  } catch (error) {
    next(error);
  }
};

export const getPackageById = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id)
      .populate('destinationId', 'name country region bestSeason category images description')
      .populate('providerId', 'name agencyName agencyBio');

    if (!pkg) {
      return res.status(404).json({ message: 'Travel package not found.' });
    }

    const isOwnerOrAdmin =
      req.user && (req.user.role === 'admin' || String(pkg.providerId._id) === String(req.user._id));

    if (pkg.status !== 'published' && !isOwnerOrAdmin) {
      return res.status(404).json({ message: 'This package is currently unavailable.' });
    }

    const reviews = await Review.find({ packageId: pkg._id })
      .populate('userId', 'name homeCity')
      .sort({ createdAt: -1 });

    res.json({ package: pkg, reviews });
  } catch (error) {
    next(error);
  }
};

export const createPackage = async (req, res, next) => {
  try {
    const {
      destinationId,
      title,
      summary,
      category,
      inclusions,
      durationDays,
      price,
      capacity,
      images,
      status,
    } = req.body;

    if (!destinationId || !title || !summary || price === undefined) {
      return res.status(400).json({ message: 'Destination, title, summary, and price are required.' });
    }

    const dest = await Destination.findById(destinationId);
    if (!dest) {
      return res.status(404).json({ message: 'Selected destination was not found.' });
    }

    const normalizeList = (val) =>
      Array.isArray(val)
        ? val.map((x) => String(x).trim()).filter(Boolean)
        : String(val || '')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);

    const parsedImages = normalizeList(images);
    const pkg = await Package.create({
      providerId: req.user._id,
      destinationId,
      title: title.trim(),
      summary: summary.trim(),
      category: category || 'Tour Package',
      inclusions: normalizeList(inclusions),
      durationDays: Number(durationDays) || 4,
      price: Number(price),
      capacity: Number(capacity) || 10,
      images: parsedImages.length ? parsedImages : dest.images.slice(0, 1),
      status: status || 'published',
    });

    const populated = await pkg.populate('destinationId', 'name country');
    res.status(201).json({ message: 'Package published successfully!', package: populated });
  } catch (error) {
    next(error);
  }
};

export const updatePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: 'Package not found.' });
    }

    if (req.user.role !== 'admin' && String(pkg.providerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to edit this package.' });
    }

    const simpleFields = ['destinationId', 'title', 'summary', 'category', 'durationDays', 'price', 'capacity', 'status'];
    simpleFields.forEach((f) => {
      if (req.body[f] !== undefined) pkg[f] = req.body[f];
    });

    if (req.body.inclusions !== undefined) {
      pkg.inclusions = Array.isArray(req.body.inclusions)
        ? req.body.inclusions.map((x) => String(x).trim()).filter(Boolean)
        : String(req.body.inclusions).split(',').map((x) => x.trim()).filter(Boolean);
    }
    if (req.body.images !== undefined) {
      pkg.images = Array.isArray(req.body.images)
        ? req.body.images.map((x) => String(x).trim()).filter(Boolean)
        : String(req.body.images).split(',').map((x) => x.trim()).filter(Boolean);
    }

    await pkg.save();
    res.json({ message: 'Package updated successfully.', package: pkg });
  } catch (error) {
    next(error);
  }
};

export const deletePackage = async (req, res, next) => {
  try {
    const pkg = await Package.findById(req.params.id);
    if (!pkg) {
      return res.status(404).json({ message: 'Package not found.' });
    }

    if (req.user.role !== 'admin' && String(pkg.providerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to delete this package.' });
    }

    await pkg.deleteOne();
    res.json({ message: 'Package deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
