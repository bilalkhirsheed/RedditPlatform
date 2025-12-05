
import Entity from "../models/Entity.js";
import Mention from "../models/Mention.js";

export const processEntitiesForMention = async (req, res) => {
  try {
    const { mentionId, entitiesDetected } = req.body; 
    // entitiesDetected = [{ name: "Tesla", type: "organization", score: 0.92 }, ...]

    const mention = await Mention.findOne({ mentionId });
    if (!mention) return res.status(404).json({ message: "Mention not found" });

    const entityIds = [];

    for (const ent of entitiesDetected) {
      // Find or create entity
      let entity = await Entity.findOne({ name: ent.name });

      if (!entity) {
        entity = new Entity({
          name: ent.name,
          type: ent.type || "topic",
          score: ent.score || 0,
          tags: ent.tags || [],
          attrs: ent.attrs || {},
        });
        await entity.save();
      }

      entityIds.push(entity._id);
    }

    // Update mention to link with these entities
    mention.entities = entitiesDetected.map(e => e.name);
    mention.entity_id = entityIds[0]; // link first one as primary entity (optional)
    await mention.save();

    res.status(200).json({ message: "Entities processed and mention updated", mention });
  } catch (error) {
    console.error("Error processing entities:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
