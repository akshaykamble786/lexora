{
  "name": "Book",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Title of the book"
    },
    "author": {
      "type": "string",
      "description": "Author of the book"
    },
    "file_url": {
      "type": "string",
      "description": "URL to the PDF file"
    },
    "cover_image": {
      "type": "string",
      "description": "URL to book cover image"
    },
    "total_pages": {
      "type": "number",
      "description": "Total number of pages in the PDF"
    },
    "current_page": {
      "type": "number",
      "default": 1,
      "description": "Current reading page"
    },
    "completion_percentage": {
      "type": "number",
      "default": 0,
      "description": "Reading completion percentage"
    },
    "table_of_contents": {
      "type": "array",
      "description": "Generated table of contents",
      "items": {
        "type": "object",
        "properties": {
          "title": {
            "type": "string"
          },
          "page": {
            "type": "number"
          },
          "level": {
            "type": "number"
          }
        }
      }
    },
    "bookmarks": {
      "type": "array",
      "description": "User bookmarks",
      "items": {
        "type": "object",
        "properties": {
          "page": {
            "type": "number"
          },
          "note": {
            "type": "string"
          },
          "timestamp": {
            "type": "string"
          }
        }
      }
    },
    "reading_settings": {
      "type": "object",
      "description": "User reading preferences",
      "properties": {
        "theme": {
          "type": "string",
          "default": "light"
        },
        "font_size": {
          "type": "number",
          "default": 16
        },
        "line_height": {
          "type": "number",
          "default": 1.6
        }
      }
    },
    "ai_content": {
      "type": "object",
      "description": "AI-generated content per page",
      "properties": {
        "explanations": {
          "type": "object",
          "description": "Page explanations keyed by page number"
        },
        "visualizations": {
          "type": "object",
          "description": "Page visualizations keyed by page number"
        }
      },
      "default": {
        "explanations": {},
        "visualizations": {}
      }
    }
  },
  "required": [
    "title",
    "file_url"
  ]
}