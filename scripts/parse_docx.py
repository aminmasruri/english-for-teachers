import json
import os
import re
import zipfile
import xml.etree.ElementTree as ET

NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}


def get_paragraph_text(p):
    return "".join(t.text or "" for t in p.findall(".//w:t", NS)).strip()


def get_cell_paragraphs(tc):
    return [txt for p in tc.findall("w:p", NS) if (txt := get_paragraph_text(p))]


def get_cell_text(tc):
    return "\n".join(get_cell_paragraphs(tc))


def parse_docx(docx_path):
    with zipfile.ZipFile(docx_path) as z:
        root = ET.fromstring(z.read("word/document.xml"))

    body = list(root.find("w:body", NS))

    parts = []
    current_part = None
    current_section = None
    phrase_counter = 0
    total_subsections = 0

    for idx, child in enumerate(body):
        tag = child.tag.split("}")[-1]

        if tag == "tbl":
            rows = child.findall("w:tr", NS)
            if not rows:
                continue

            first_tcs = rows[0].findall("w:tc", NS)
            first_cells = [get_cell_text(tc) for tc in first_tcs]

            # Check if this is a Part header table (single row, single cell starting with PART N:)
            if len(rows) == 1 and len(first_tcs) == 1:
                paras = get_cell_paragraphs(first_tcs[0])
                if paras and re.match(r"^PART\s+(\d+)\s*:\s*(.+)$", paras[0], re.IGNORECASE):
                    m = re.match(r"^PART\s+(\d+)\s*:\s*(.+)$", paras[0], re.IGNORECASE)
                    part_num = int(m.group(1))
                    # Convert ALL CAPS part title to Title Case matching spec
                    raw_title = m.group(2).strip()
                    part_title_map = {
                        1: "The Learning Session",
                        2: "Specific Teaching Contexts",
                        3: "Outside the Classroom & School Life",
                    }
                    part_title = part_title_map.get(part_num, raw_title.title())
                    part_desc = " ".join(paras[1:]).strip() if len(paras) > 1 else ""

                    current_part = {
                        "id": f"part-{part_num}",
                        "number": part_num,
                        "title": part_title,
                        "description": part_desc,
                        "phraseCount": 0,
                        "sections": [],
                    }
                    parts.append(current_part)
                    current_section = None
                    continue

            # Check if this is a phrase table (row 0 = ['English Expression', 'Bahasa Indonesia'])
            if (
                len(first_cells) == 2
                and first_cells[0].lower() == "english expression"
                and first_cells[1].lower() == "bahasa indonesia"
            ):
                if current_section is None:
                    raise ValueError(f"Found phrase table at body index {idx} with no active section!")

                current_sub = None
                sub_idx = 0

                for r in rows[1:]:
                    tcs = r.findall("w:tc", NS)
                    if len(tcs) == 1:
                        sub_title = get_cell_text(tcs[0]).strip()
                        if not sub_title:
                            continue
                        sub_idx += 1
                        total_subsections += 1
                        current_sub = {
                            "id": f"{current_section['id']}-sub-{sub_idx}",
                            "title": sub_title,
                            "phrases": [],
                        }
                        current_section["subsections"].append(current_sub)
                    elif len(tcs) >= 2:
                        en = get_cell_text(tcs[0]).strip()
                        id_text = get_cell_text(tcs[1]).strip()
                        if not en and not id_text:
                            continue
                        if current_sub is None:
                            sub_idx += 1
                            total_subsections += 1
                            current_sub = {
                                "id": f"{current_section['id']}-sub-{sub_idx}",
                                "title": current_section["title"],
                                "phrases": [],
                            }
                            current_section["subsections"].append(current_sub)

                        phrase_counter += 1
                        phrase = {
                            "id": f"p-{phrase_counter:03d}",
                            "en": en,
                            "idText": id_text,
                            "partId": current_part["id"],
                            "partNumber": current_part["number"],
                            "partTitle": current_part["title"],
                            "sectionId": current_section["id"],
                            "sectionTitle": current_section["title"],
                            "subsection": current_sub["title"],
                        }
                        current_sub["phrases"].append(phrase)
                        current_section["phraseCount"] += 1
                        current_part["phraseCount"] += 1

        elif tag == "p":
            text = get_paragraph_text(child)
            m = re.match(r"^(\d+\.\d+)\s+(.+)$", text)
            if m and current_part is not None:
                sec_num = m.group(1).strip()
                sec_title = m.group(2).strip()
                current_section = {
                    "id": sec_num,
                    "number": sec_num,
                    "title": sec_title,
                    "partId": current_part["id"],
                    "partNumber": current_part["number"],
                    "partTitle": current_part["title"],
                    "phraseCount": 0,
                    "subsections": [],
                }
                current_part["sections"].append(current_section)

    total_sections = sum(len(p["sections"]) for p in parts)
    data = {
        "meta": {
            "title": "Class-Talk",
            "subtitle": "Interactive Teacher's English Phrasebook • Revised K-12 Edition",
            "totalParts": len(parts),
            "totalSections": total_sections,
            "totalSubsections": total_subsections,
            "totalPhrases": phrase_counter,
        },
        "parts": parts,
    }
    return data


def main():
    docx_path = "Class-Talk-Revised-Edition.docx"
    out_path = os.path.join("data", "phrases.json")
    out_js_path = os.path.join("data", "phrases.js")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    data = parse_docx(docx_path)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(out_js_path, "w", encoding="utf-8") as f:
        f.write("window.CLASSTALK_DATA = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")

    meta = data["meta"]
    print(f"Wrote {out_path} and {out_js_path}")
    print(
        f"Summary: {meta['totalParts']} Parts, {meta['totalSections']} Sections, "
        f"{meta['totalSubsections']} Subsections, {meta['totalPhrases']} Phrases"
    )
    print("-" * 70)
    for p in data["parts"]:
        print(f"Part {p['number']}: {p['title']} ({p['phraseCount']} phrases)")
        for s in p["sections"]:
            print(
                f"  {s['number']} {s['title']} — {s['phraseCount']} phrases, "
                f"{len(s['subsections'])} subsections"
            )


if __name__ == "__main__":
    main()
