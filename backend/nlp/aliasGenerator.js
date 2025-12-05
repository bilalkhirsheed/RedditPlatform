class AliasGenerator {
  constructor() {
    // Common abbreviations and their full forms
    this.abbreviations = {
      'nyc': 'New York City',
      'ny': 'New York',
      'la': 'Los Angeles',
      'sf': 'San Francisco',
      'dc': 'Washington DC',
      'uk': 'United Kingdom',
      'usa': 'United States',
      'uae': 'United Arab Emirates',
      'nyc': 'New York City',
      'chi': 'Chicago',
      'mia': 'Miami',
      'sea': 'Seattle',
      'pdx': 'Portland',
      'atx': 'Austin',
      'phx': 'Phoenix',
      'slc': 'Salt Lake City'
    };

    // Common variations and nicknames
    this.nicknames = {
      'new york': ['big apple', 'nyc', 'gotham'],
      'los angeles': ['la', 'city of angels', 'la la land'],
      'san francisco': ['sf', 'frisco', 'san fran', 'bay area'],
      'chicago': ['chi', 'windy city', 'second city'],
      'miami': ['mia', 'magic city'],
      'las vegas': ['vegas', 'sin city'],
      'new orleans': ['nola', 'big easy'],
      'philadelphia': ['philly', 'city of brotherly love'],
      'boston': ['beantown'],
      'paris': ['city of light', 'city of love'],
      'london': ['the big smoke'],
      'tokyo': ['toky', 'edo'],
      'sydney': ['harbour city'],
      'melbourne': ['melbs'],
      'oslo': ['christiania'],
      'stockholm': ['venice of the north'],
      'amsterdam': ['venice of the north'],
      'venice': ['serenissima']
    };

    // Plural/singular patterns
    this.pluralPatterns = [
      { plural: /ies$/i, singular: 'y' },
      { plural: /es$/i, singular: '' },
      { plural: /s$/i, singular: '' }
    ];
  }

  // Generate aliases for entity name
  generateAliases(entityName, fuzzyMatches = []) {
    const aliases = new Set();
    const nameLower = entityName.toLowerCase().trim();

    // 1. Add fuzzy match variations
    fuzzyMatches.forEach(match => {
      if (match.name && match.name.toLowerCase() !== nameLower) {
        aliases.add(match.name);
      }
    });

    // 2. Add abbreviations (if entity matches abbreviation)
    Object.entries(this.abbreviations).forEach(([abbr, full]) => {
      if (nameLower === full.toLowerCase()) {
        aliases.add(abbr.toUpperCase());
      } else if (nameLower === abbr.toLowerCase()) {
        aliases.add(full);
      }
    });

    // 3. Add nicknames (hardcoded + dynamic detection)
    if (this.nicknames[nameLower]) {
      this.nicknames[nameLower].forEach(nickname => {
        aliases.add(nickname);
      });
    }
    
    // Dynamic: Extract potential aliases from entity name patterns
    // Works for ANY entity, not just hardcoded ones
    this.extractDynamicAliases(nameLower, aliases);

    // 4. Add plural/singular variations
    const plural = this.getPluralForm(entityName);
    const singular = this.getSingularForm(entityName);
    
    if (plural && plural !== entityName) {
      aliases.add(plural);
    }
    if (singular && singular !== entityName) {
      aliases.add(singular);
    }

    // 5. Add lowercase/uppercase variations (if different)
    if (entityName !== entityName.toLowerCase()) {
      aliases.add(entityName.toLowerCase());
    }
    if (entityName !== entityName.toUpperCase()) {
      aliases.add(entityName.toUpperCase());
    }

    // 6. Add common spelling variations
    const variations = this.getSpellingVariations(entityName);
    variations.forEach(variation => aliases.add(variation));

    return Array.from(aliases).filter(alias => 
      alias.length > 1 && 
      alias.length < 100 &&
      alias !== entityName
    );
  }

  // Get plural form
  getPluralForm(word) {
    const wordLower = word.toLowerCase();
    
    // Common irregular plurals
    if (wordLower.endsWith('city')) return word.replace(/city$/i, 'cities');
    if (wordLower.endsWith('y')) return word.replace(/y$/i, 'ies');
    if (wordLower.endsWith('s') || wordLower.endsWith('x') || wordLower.endsWith('z') || 
        wordLower.endsWith('ch') || wordLower.endsWith('sh')) {
      return word + 'es';
    }
    if (!wordLower.endsWith('s')) {
      return word + 's';
    }
    return word;
  }

  // Get singular form
  getSingularForm(word) {
    const wordLower = word.toLowerCase();
    
    if (wordLower.endsWith('ies')) return word.replace(/ies$/i, 'y');
    if (wordLower.endsWith('cities')) return word.replace(/cities$/i, 'city');
    if (wordLower.endsWith('es')) return word.replace(/es$/i, '');
    if (wordLower.endsWith('s') && wordLower.length > 3) {
      return word.slice(0, -1);
    }
    return word;
  }

  // Get spelling variations (common international variations)
  getSpellingVariations(word) {
    const variations = [];
    const wordLower = word.toLowerCase();

    // Common variations
    const variationMap = {
      'color': 'colour',
      'favor': 'favour',
      'center': 'centre',
      'theater': 'theatre',
      'traveler': 'traveller'
    };

    Object.entries(variationMap).forEach(([us, uk]) => {
      if (wordLower.includes(us)) {
        variations.push(word.replace(new RegExp(us, 'gi'), uk));
      }
      if (wordLower.includes(uk)) {
        variations.push(word.replace(new RegExp(uk, 'gi'), us));
      }
    });

    return variations;
  }

  // Dynamic alias extraction from entity name patterns (works for ANY entity)
  extractDynamicAliases(nameLower, aliases) {
    // Extract acronyms (e.g., "Los Angeles" -> "LA", "New York City" -> "NYC")
    const words = nameLower.split(/\s+/);
    if (words.length >= 2) {
      // Generate acronym from first letters
      const acronym = words.map(w => w.charAt(0)).join('').toUpperCase();
      if (acronym.length >= 2 && acronym.length <= 5) {
        aliases.add(acronym);
      }
      
      // If entity has common words, extract abbreviations
      words.forEach((word, index) => {
        if (word.length > 3 && index < 2) {
          // First 3-4 letters can be abbreviation (e.g., "Los" -> "LOS")
          aliases.add(word.substring(0, 3).toUpperCase());
        }
      });
    }

    // Extract common word combinations as potential aliases
    // (e.g., "New York" might be referred to as just "York" in some contexts)
    if (words.length > 1) {
      // Last word might be used alone
      aliases.add(words[words.length - 1]);
      // First word might be used alone
      if (words[0].length > 4) {
        aliases.add(words[0]);
      }
    }

    // Remove the original name if accidentally added
    aliases.delete(nameLower);
  }

  // Generate aliases from mention context (when entity is mentioned with variations)
  extractAliasesFromContext(entityName, context) {
    const aliases = new Set();
    if (!context) return Array.from(aliases);

    const contextLower = context.toLowerCase();
    const nameLower = entityName.toLowerCase();

    // Look for patterns like "also known as", "aka", "also called"
    const akaPatterns = [
      /also known as\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /aka\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /also called\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /\(([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\)/g,
      // Pattern: "entity (alias)"
      new RegExp(`${nameLower}\\s+\\(([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)*)\\)`, 'gi'),
      // Pattern: "alias (entity)"
      new RegExp(`([A-Z][a-z]+(?:\\s+[A-Z][a-z]+)*)\\s+\\(${nameLower}\\)`, 'gi')
    ];

    akaPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(context)) !== null) {
        const alias = match[1]?.trim() || match[0]?.trim();
        if (alias && alias.toLowerCase() !== nameLower && alias.length > 1 && alias.length < 50) {
          aliases.add(alias);
        }
      }
    });

    // Extract common variations found near entity name
    // (e.g., if "KL" appears near "Kuala Lumpur", it might be an alias)
    const wordsNearEntity = contextLower.match(new RegExp(`\\b(\\w{2,10})\\b`, 'gi'));
    if (wordsNearEntity) {
      wordsNearEntity.forEach(word => {
        const wordClean = word.trim().toLowerCase();
        // If short word (2-5 chars) appears near entity, might be abbreviation
        if (wordClean.length >= 2 && wordClean.length <= 5 && 
            wordClean !== nameLower && 
            !this.isCommonWord(wordClean)) {
          // Check if it's close to entity name in text (within 50 chars)
          const entityIndex = contextLower.indexOf(nameLower);
          const wordIndex = contextLower.indexOf(wordClean);
          if (entityIndex !== -1 && wordIndex !== -1 && 
              Math.abs(entityIndex - wordIndex) < 50) {
            aliases.add(wordClean);
          }
        }
      });
    }

    return Array.from(aliases);
  }

  // Helper: Check if word is too common to be an alias
  isCommonWord(word) {
    const commonWords = ['the', 'and', 'or', 'but', 'for', 'with', 'from', 'to', 
      'in', 'at', 'on', 'by', 'of', 'is', 'are', 'was', 'were', 'be', 'been',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should'];
    return commonWords.includes(word.toLowerCase());
  }
}

export default new AliasGenerator();

