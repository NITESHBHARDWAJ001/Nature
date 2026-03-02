const Event = require('../models/Event');
const Chatroom = require('../models/Chatroom');

// Create event
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, imageURL } = req.body;

    const event = new Event({
      title,
      description,
      date,
      imageURL,
      creatorId: req.userId,
      participants: [req.userId]
    });

    await event.save();

    // Auto-create linked chatroom
    const chatroom = new Chatroom({
      name: `${title} - Event Chat`,
      description: `Chat for event: ${title}`,
      type: 'public',
      creatorId: req.userId,
      eventId: event._id,
      members: [req.userId]
    });

    await chatroom.save();

    event.chatroomId = chatroom._id;
    await event.save();

    await event.populate('creatorId', 'name profilePhotoURL');

    res.status(201).json({ 
      message: 'Event created successfully', 
      event,
      chatroom
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all events
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .sort({ date: 1 })
      .populate('creatorId', 'name profilePhotoURL role');
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get event by ID
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('creatorId', 'name profilePhotoURL role')
      .populate('participants', 'name profilePhotoURL');
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Join event
exports.joinEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.participants.includes(req.userId)) {
      return res.status(400).json({ error: 'Already joined this event' });
    }

    event.participants.push(req.userId);
    await event.save();

    // Also add to event chatroom
    if (event.chatroomId) {
      const chatroom = await Chatroom.findById(event.chatroomId);
      if (chatroom && !chatroom.members.includes(req.userId)) {
        chatroom.members.push(req.userId);
        await chatroom.save();
      }
    }

    res.json({ message: 'Joined event successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
