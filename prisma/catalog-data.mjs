// Prime Printing catalogue — generated from the Vite storefront source
// (e-commerce/src/data/catalog.ts) so both apps share one catalogue/pricing
// definition. Regenerate via the extraction script; do not edit prices here
// without updating the storefront catalogue in the same change.
export const CATALOG_PRODUCTS = [
  {
    "slug": "business-cards",
    "sku": "PP-BC-400",
    "categorySlug": "custom-printing",
    "kind": "custom_printing",
    "nameEn": "Business Cards",
    "nameNy": "Makalata a Bizinesi",
    "descEn": "Full-colour cards printed on dense art board with optional matt or gloss lamination.",
    "descNy": "Makalata a bizinesi a mitundu yonse pa pepala lolimba, matt kapena gloss.",
    "basePrice": 12000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 1,
    "canvasWidthMm": 90,
    "canvasHeightMm": 50,
    "specs": [
      {
        "labelEn": "Trim Size",
        "labelNy": "Kukula",
        "value": "90 × 50 mm"
      },
      {
        "labelEn": "Bleed",
        "labelNy": "Malire",
        "value": "3 mm all sides"
      },
      {
        "labelEn": "Colour",
        "labelNy": "Mitundu",
        "value": "CMYK full colour"
      },
      {
        "labelEn": "Resolution",
        "labelNy": "Ubwino",
        "value": "300 DPI minimum"
      }
    ],
    "groups": [
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q100",
            "labelEn": "100 cards",
            "labelNy": "100",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q250",
            "labelEn": "250 cards",
            "labelNy": "250",
            "priceDelta": 8000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 cards",
            "labelNy": "500",
            "priceDelta": 14000,
            "isDefault": false
          },
          {
            "key": "q1000",
            "labelEn": "1,000 cards",
            "labelNy": "1,000",
            "priceDelta": 24000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Paper Stock",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p300",
            "labelEn": "300gsm art board",
            "labelNy": "300gsm",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p350",
            "labelEn": "350gsm art board",
            "labelNy": "350gsm",
            "priceDelta": 2000,
            "isDefault": false
          },
          {
            "key": "p400",
            "labelEn": "400gsm cotton matte",
            "labelNy": "400gsm cotton",
            "priceDelta": 4500,
            "isDefault": false
          }
        ]
      },
      {
        "key": "finish",
        "nameEn": "Finish",
        "nameNy": "Umaliza",
        "values": [
          {
            "key": "fnone",
            "labelEn": "Uncoated",
            "labelNy": "Palibe",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "fmatt",
            "labelEn": "Matt lamination",
            "labelNy": "Matt",
            "priceDelta": 2000,
            "isDefault": false
          },
          {
            "key": "fgloss",
            "labelEn": "Gloss lamination",
            "labelNy": "Gloss",
            "priceDelta": 2000,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "flyers",
    "sku": "PP-FL-130",
    "categorySlug": "custom-printing",
    "kind": "custom_printing",
    "nameEn": "Promotional Flyers",
    "nameNy": "Mapepala Ofalitsa",
    "descEn": "Sharp, vivid promotional flyers printed single or double-sided for campaigns and events.",
    "descNy": "Mapepala ofalitsa a mbali imodzi kapena ziwiri a zochitika ndi malonda.",
    "basePrice": 8000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 2,
    "canvasWidthMm": 148,
    "canvasHeightMm": 210,
    "specs": [
      {
        "labelEn": "Standard Size",
        "labelNy": "Kukula",
        "value": "A6 / A5 / A4"
      },
      {
        "labelEn": "Ink System",
        "labelNy": "Inki",
        "value": "Pigment digital CMYK"
      },
      {
        "labelEn": "Finish",
        "labelNy": "Umaliza",
        "value": "Satin art coated"
      }
    ],
    "groups": [
      {
        "key": "size",
        "nameEn": "Size",
        "nameNy": "Kukula",
        "values": [
          {
            "key": "sa6",
            "labelEn": "A6 (105 × 148 mm)",
            "labelNy": "A6",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "sa5",
            "labelEn": "A5 (148 × 210 mm)",
            "labelNy": "A5",
            "priceDelta": 1500,
            "isDefault": false
          },
          {
            "key": "sa4",
            "labelEn": "A4 (210 × 297 mm)",
            "labelNy": "A4",
            "priceDelta": 4000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q50",
            "labelEn": "50 flyers",
            "labelNy": "50",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q100",
            "labelEn": "100 flyers",
            "labelNy": "100",
            "priceDelta": 2500,
            "isDefault": false
          },
          {
            "key": "q250",
            "labelEn": "250 flyers",
            "labelNy": "250",
            "priceDelta": 7000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 flyers",
            "labelNy": "500",
            "priceDelta": 12000,
            "isDefault": false
          },
          {
            "key": "q1000",
            "labelEn": "1,000 flyers",
            "labelNy": "1,000",
            "priceDelta": 20000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "sides",
        "nameEn": "Print Sides",
        "nameNy": "Mbali",
        "values": [
          {
            "key": "s1",
            "labelEn": "Single-sided",
            "labelNy": "Mbali imodzi",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "s2",
            "labelEn": "Double-sided",
            "labelNy": "Mbali ziwiri",
            "priceDelta": 1500,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Paper Stock",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p130",
            "labelEn": "130gsm gloss art",
            "labelNy": "130gsm",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p170",
            "labelEn": "170gsm silk art",
            "labelNy": "170gsm",
            "priceDelta": 1000,
            "isDefault": false
          },
          {
            "key": "p200",
            "labelEn": "200gsm satin card",
            "labelNy": "200gsm",
            "priceDelta": 2500,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "brochures",
    "sku": "PP-BR-210",
    "categorySlug": "bulk-wholesale",
    "kind": "bulk",
    "nameEn": "Folded Brochures",
    "nameNy": "Maburoshua",
    "descEn": "Precision-scored bi-fold, tri-fold, and 8-page booklets for company profiles and menus.",
    "descNy": "Maburoshua okhotakhota a menyu, mapulogalamu ndi mbiri ya kampani.",
    "basePrice": 15000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 3,
    "canvasWidthMm": 210,
    "canvasHeightMm": 297,
    "specs": [
      {
        "labelEn": "Flat Sheet",
        "labelNy": "Pepala",
        "value": "297 × 210 mm (A4)"
      },
      {
        "labelEn": "Scoring",
        "labelNy": "Kupindira",
        "value": "Creased before fold"
      },
      {
        "labelEn": "Binding",
        "labelNy": "Kumanga",
        "value": "Saddle-stitched (booklets)"
      }
    ],
    "groups": [
      {
        "key": "type",
        "nameEn": "Fold Type",
        "nameNy": "Mtundu",
        "values": [
          {
            "key": "tbi",
            "labelEn": "A4 bi-fold",
            "labelNy": "A4 yokhotakhota",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "ttri",
            "labelEn": "A4 tri-fold",
            "labelNy": "A4 yokhotakhota kawiri",
            "priceDelta": 1500,
            "isDefault": false
          },
          {
            "key": "tbk",
            "labelEn": "A4 booklet (8pp)",
            "labelNy": "Bukhulu la A4 (8pp)",
            "priceDelta": 6000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q50",
            "labelEn": "50 copies",
            "labelNy": "50",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q100",
            "labelEn": "100 copies",
            "labelNy": "100",
            "priceDelta": 5000,
            "isDefault": false
          },
          {
            "key": "q250",
            "labelEn": "250 copies",
            "labelNy": "250",
            "priceDelta": 13000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 copies",
            "labelNy": "500",
            "priceDelta": 24000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "sides",
        "nameEn": "Print Sides",
        "nameNy": "Mbali",
        "values": [
          {
            "key": "s1",
            "labelEn": "Single-sided",
            "labelNy": "Mbali imodzi",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "s2",
            "labelEn": "Double-sided",
            "labelNy": "Mbali ziwiri",
            "priceDelta": 2000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Paper Stock",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p130",
            "labelEn": "130gsm art",
            "labelNy": "130gsm",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p170",
            "labelEn": "170gsm silk",
            "labelNy": "170gsm",
            "priceDelta": 1500,
            "isDefault": false
          },
          {
            "key": "p200",
            "labelEn": "200gsm satin",
            "labelNy": "200gsm",
            "priceDelta": 3000,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "letterheads",
    "sku": "PP-LH-100",
    "categorySlug": "stationery-office",
    "kind": "product",
    "nameEn": "Corporate Letterheads",
    "nameNy": "Mapepala a Leta",
    "descEn": "Crisp A4 letterheads on bright archival bond paper engineered for laser and inkjet printers.",
    "descNy": "Mapepala a leta a A4 pa pepala labwino la bond lojambulira bwino.",
    "basePrice": 15000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 4,
    "canvasWidthMm": 210,
    "canvasHeightMm": 297,
    "specs": [
      {
        "labelEn": "Trim Size",
        "labelNy": "Kukula",
        "value": "210 × 297 mm (A4)"
      },
      {
        "labelEn": "Printer Ready",
        "labelNy": "Maprinta",
        "value": "Laser & inkjet safe"
      },
      {
        "labelEn": "Whiteness",
        "labelNy": "Uyera",
        "value": "CIE 165 bright white"
      }
    ],
    "groups": [
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q100",
            "labelEn": "100 sheets",
            "labelNy": "100",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q250",
            "labelEn": "250 sheets",
            "labelNy": "250",
            "priceDelta": 6000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 sheets",
            "labelNy": "500",
            "priceDelta": 11000,
            "isDefault": false
          },
          {
            "key": "q1000",
            "labelEn": "1,000 sheets",
            "labelNy": "1,000",
            "priceDelta": 20000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Paper Stock",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p80",
            "labelEn": "80gsm bond",
            "labelNy": "80gsm bond",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p100",
            "labelEn": "100gsm premium bond",
            "labelNy": "100gsm bond",
            "priceDelta": 2500,
            "isDefault": false
          },
          {
            "key": "p120",
            "labelEn": "120gsm textured cotton",
            "labelNy": "120gsm cotton",
            "priceDelta": 5500,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "posters",
    "sku": "PP-PO-A2",
    "categorySlug": "printing-services",
    "kind": "printing_service",
    "nameEn": "Large Format Posters",
    "nameNy": "Zikwangwani",
    "descEn": "Gallery-grade matte and satin posters for architectural plans, retail displays, and campaigns.",
    "descNy": "Zikwangwani za mitundu yonse za malonda, zochitika ndi mapulani.",
    "basePrice": 6000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 5,
    "canvasWidthMm": 297,
    "canvasHeightMm": 420,
    "specs": [
      {
        "labelEn": "Sizes",
        "labelNy": "Kukula",
        "value": "A3, A2, A1 wide-format"
      },
      {
        "labelEn": "Ink",
        "labelNy": "Inki",
        "value": "Fade-resistant pigment"
      },
      {
        "labelEn": "Packing",
        "labelNy": "Kulongedza",
        "value": "Protective sleeve / tube"
      }
    ],
    "groups": [
      {
        "key": "size",
        "nameEn": "Size",
        "nameNy": "Kukula",
        "values": [
          {
            "key": "sa3",
            "labelEn": "A3 (297 × 420 mm)",
            "labelNy": "A3",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "sa2",
            "labelEn": "A2 (420 × 594 mm)",
            "labelNy": "A2",
            "priceDelta": 4500,
            "isDefault": false
          },
          {
            "key": "sa1",
            "labelEn": "A1 (594 × 841 mm)",
            "labelNy": "A1",
            "priceDelta": 9500,
            "isDefault": false
          }
        ]
      },
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q5",
            "labelEn": "5 posters",
            "labelNy": "5",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q10",
            "labelEn": "10 posters",
            "labelNy": "10",
            "priceDelta": 5000,
            "isDefault": false
          },
          {
            "key": "q25",
            "labelEn": "25 posters",
            "labelNy": "25",
            "priceDelta": 12000,
            "isDefault": false
          },
          {
            "key": "q50",
            "labelEn": "50 posters",
            "labelNy": "50",
            "priceDelta": 22000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Media",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p170",
            "labelEn": "170gsm matte photo",
            "labelNy": "170gsm matt",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p220",
            "labelEn": "220gsm satin poster",
            "labelNy": "220gsm satin",
            "priceDelta": 2000,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "event-cards",
    "sku": "PP-EV-57",
    "categorySlug": "custom-printing",
    "kind": "custom_printing",
    "nameEn": "Wedding & Event Cards",
    "nameNy": "Makalata a Ukwati",
    "descEn": "Refined invitations crafted on textured cardstock with optional lamination and gold foil edge.",
    "descNy": "Makalata a ukwati ndi misonkhano pa pepala lokongola ndi golide.",
    "basePrice": 18000,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 6,
    "canvasWidthMm": 127,
    "canvasHeightMm": 178,
    "specs": [
      {
        "labelEn": "Card Size",
        "labelNy": "Kukula",
        "value": "A6 / 5×7\" / DL"
      },
      {
        "labelEn": "Envelopes",
        "labelNy": "Maenvulopu",
        "value": "Matched matte stock"
      },
      {
        "labelEn": "Foil Option",
        "labelNy": "Golide",
        "value": "Hot-stamped gold foil"
      }
    ],
    "groups": [
      {
        "key": "size",
        "nameEn": "Size",
        "nameNy": "Kukula",
        "values": [
          {
            "key": "sa6",
            "labelEn": "A6",
            "labelNy": "A6",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "s57",
            "labelEn": "5 × 7 inch",
            "labelNy": "5×7 inchi",
            "priceDelta": 500,
            "isDefault": false
          },
          {
            "key": "sdl",
            "labelEn": "DL (99 × 210 mm)",
            "labelNy": "DL",
            "priceDelta": 800,
            "isDefault": false
          }
        ]
      },
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q50",
            "labelEn": "50 cards",
            "labelNy": "50",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q100",
            "labelEn": "100 cards",
            "labelNy": "100",
            "priceDelta": 5000,
            "isDefault": false
          },
          {
            "key": "q200",
            "labelEn": "200 cards",
            "labelNy": "200",
            "priceDelta": 11000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 cards",
            "labelNy": "500",
            "priceDelta": 26000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "paper",
        "nameEn": "Paper Stock",
        "nameNy": "Pepala",
        "values": [
          {
            "key": "p250",
            "labelEn": "250gsm matte",
            "labelNy": "250gsm matt",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "p300",
            "labelEn": "300gsm heavy art",
            "labelNy": "300gsm",
            "priceDelta": 2000,
            "isDefault": false
          },
          {
            "key": "ptex",
            "labelEn": "Textured cotton",
            "labelNy": "Yakwechuka",
            "priceDelta": 3000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "finish",
        "nameEn": "Finish",
        "nameNy": "Umaliza",
        "values": [
          {
            "key": "fnone",
            "labelEn": "None",
            "labelNy": "Palibe",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "fmatt",
            "labelEn": "Matt lamination",
            "labelNy": "Matt",
            "priceDelta": 1000,
            "isDefault": false
          },
          {
            "key": "fgloss",
            "labelEn": "Gloss lamination",
            "labelNy": "Gloss",
            "priceDelta": 1000,
            "isDefault": false
          },
          {
            "key": "ffoil",
            "labelEn": "Gold foil accent",
            "labelNy": "Golide",
            "priceDelta": 2500,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "receipt-invoice-books",
    "sku": "PP-BK-NCR",
    "categorySlug": "books",
    "kind": "product",
    "nameEn": "NCR Receipt & Invoice Books",
    "nameNy": "Mabuku a Malisiti ndi Mainvoisi",
    "descEn": "Custom-numbered duplicate and triplicate carbonless books perforated and tape-bound.",
    "descNy": "Mabuku a malisiti okhala ndi manambala a duplicate kapena triplicate.",
    "basePrice": 22000,
    "unitOfMeasure": "set of 5",
    "minOrderQty": 1,
    "sortOrder": 7,
    "specs": [
      {
        "labelEn": "Sets per Book",
        "labelNy": "Masamba",
        "value": "50 numbered sets"
      },
      {
        "labelEn": "Copies",
        "labelNy": "Makope",
        "value": "Duplicate / Triplicate"
      },
      {
        "labelEn": "Binding",
        "labelNy": "Kumanga",
        "value": "Perforated board cover"
      }
    ],
    "groups": [
      {
        "key": "quantity",
        "nameEn": "Pack Size",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q5",
            "labelEn": "5 books",
            "labelNy": "5 mabuku",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q10",
            "labelEn": "10 books",
            "labelNy": "10 mabuku",
            "priceDelta": 18000,
            "isDefault": false
          },
          {
            "key": "q25",
            "labelEn": "25 books",
            "labelNy": "25 mabuku",
            "priceDelta": 48000,
            "isDefault": false
          }
        ]
      },
      {
        "key": "copies",
        "nameEn": "Parts",
        "nameNy": "Makope",
        "values": [
          {
            "key": "c2",
            "labelEn": "Duplicate (2-part)",
            "labelNy": "2-part",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "c3",
            "labelEn": "Triplicate (3-part)",
            "labelNy": "3-part",
            "priceDelta": 5500,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "school-record-pack",
    "sku": "PP-SC-100",
    "categorySlug": "school-supplies",
    "kind": "bulk",
    "nameEn": "School Term Record Pack",
    "nameNy": "Phukusi la Mabuku a Sukulu",
    "descEn": "Bundle of stitched class registers, scheme of work pads, and termly report cards.",
    "descNy": "Mabuku a kalasi, mapadi a ntchito ndi malipoti a ana a sukulu.",
    "basePrice": 35000,
    "unitOfMeasure": "bundle",
    "minOrderQty": 1,
    "sortOrder": 8,
    "specs": [
      {
        "labelEn": "Contents",
        "labelNy": "Zili mkati",
        "value": "10 registers + 50 report cards"
      },
      {
        "labelEn": "Stock",
        "labelNy": "Pepala",
        "value": "80gsm ruled bond"
      },
      {
        "labelEn": "Cover",
        "labelNy": "Chivundikiro",
        "value": "250gsm colour board"
      }
    ],
    "groups": [
      {
        "key": "tier",
        "nameEn": "School Size",
        "nameNy": "Kukula kwa Sukulu",
        "values": [
          {
            "key": "tsm",
            "labelEn": "Standard (1 term)",
            "labelNy": "Standard",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "tmd",
            "labelEn": "Department (3×)",
            "labelNy": "Department",
            "priceDelta": 62000,
            "isDefault": false
          },
          {
            "key": "tlg",
            "labelEn": "Full School (6×)",
            "labelNy": "Full School",
            "priceDelta": 120000,
            "isDefault": false
          }
        ]
      }
    ]
  },
  {
    "slug": "branded-envelopes",
    "sku": "PP-EN-DL",
    "categorySlug": "stationery-office",
    "kind": "product",
    "nameEn": "Branded Envelopes",
    "nameNy": "Maenvulopu Olembedwa",
    "descEn": "Crisp corporate DL, C5, and A4 kraft or white envelopes printed with your return logo.",
    "descNy": "Maenvulopu a DL, C5 ndi A4 olembedwa dzina la kampani yanu.",
    "basePrice": 14500,
    "unitOfMeasure": "pack",
    "minOrderQty": 1,
    "sortOrder": 9,
    "specs": [
      {
        "labelEn": "Seal",
        "labelNy": "Chomatira",
        "value": "Peel & seal strip"
      },
      {
        "labelEn": "Stock",
        "labelNy": "Pepala",
        "value": "100gsm smooth white"
      },
      {
        "labelEn": "Sizes",
        "labelNy": "Kukula",
        "value": "DL, C5, C4/A4"
      }
    ],
    "groups": [
      {
        "key": "size",
        "nameEn": "Envelope Size",
        "nameNy": "Kukula",
        "values": [
          {
            "key": "dl",
            "labelEn": "DL (110 × 220 mm)",
            "labelNy": "DL",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "c5",
            "labelEn": "C5 (162 × 229 mm)",
            "labelNy": "C5",
            "priceDelta": 3500,
            "isDefault": false
          },
          {
            "key": "c4",
            "labelEn": "C4 / A4 (229 × 324 mm)",
            "labelNy": "C4 / A4",
            "priceDelta": 6500,
            "isDefault": false
          }
        ]
      },
      {
        "key": "quantity",
        "nameEn": "Quantity",
        "nameNy": "Chiwerengero",
        "values": [
          {
            "key": "q100",
            "labelEn": "100 envelopes",
            "labelNy": "100",
            "priceDelta": 0,
            "isDefault": true
          },
          {
            "key": "q250",
            "labelEn": "250 envelopes",
            "labelNy": "250",
            "priceDelta": 12000,
            "isDefault": false
          },
          {
            "key": "q500",
            "labelEn": "500 envelopes",
            "labelNy": "500",
            "priceDelta": 24000,
            "isDefault": false
          }
        ]
      }
    ]
  }
];

export const CATALOG_SETTINGS = {
  "shop.name": "Prime Printing",
  "shop.tagline.en": "Quality printing made in Dedza, Malawi",
  "shop.tagline.ny": "Ntchito zaprinta zabwino za ku Dedza, Malawi",
  "shop.address": "Dedza Boma, Dedza, Malawi",
  "shop.phone": "+265 992 525 222",
  "shop.whatsapp": "265992525222",
  "shop.email": "info.primemw@gmail.com",
  "shop.hours_en": "Mon – Sat · 07:30 – 17:30",
  "shop.hours_ny": "Lolemba – Loweruka · 07:30 – 17:30",
  "delivery.terms.en": "Free delivery within Dedza town. Outside Dedza town, collect at our Dedza Boma shop or arrange courier dispatch.",
  "delivery.terms.ny": "Kuperekera kwaulere mu msumba wa Dedza. Kunja kwa Dedza, mudzitenge oda yanu pa shapu yathu kapena courier.",
  "delivery.fee": "0",
  "delivery.freeAbove": "0",
  "payment.airtel": "0999 000 000 — Prime Printing",
  "payment.mpamba": "0881 000 000 — Prime Printing",
  "payment.bank": "National Bank of Malawi, Dedza Branch — Account: 0123456789000",
  "notify.adminWhatsapp": "265992525222",
  "notify.adminEmail": ""
};
