from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output"
DOCX = OUT / "Omar_Ramadan_ATS_Resume.docx"

FONT = "Calibri"
ACCENT = RGBColor(34, 34, 34)
MUTED = RGBColor(95, 95, 95)
BLACK = RGBColor(0, 0, 0)
RULE = "666666"


def set_run_font(run, size=None, color=None, bold=None, italic=None, underline=None):
    run.font.name = FONT
    run._element.rPr.rFonts.set(qn("w:ascii"), FONT)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic
    if underline is not None:
        run.underline = underline


def style_para(p, before=0, after=4, line=1.08, keep_next=False, keep_together=False):
    pf = p.paragraph_format
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    pf.line_spacing = line
    pf.keep_with_next = keep_next
    pf.keep_together = keep_together


def add_text(p, text, size=10, color=BLACK, bold=False, italic=False):
    run = p.add_run(text)
    set_run_font(run, size=size, color=color, bold=bold, italic=italic)
    return run


def add_hyperlink(paragraph, text, url, size=9.8):
    r_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)

    new_run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    r_style = OxmlElement("w:rStyle")
    r_style.set(qn("w:val"), "Hyperlink")
    r_pr.append(r_style)
    new_run.append(r_pr)
    text_el = OxmlElement("w:t")
    text_el.text = text
    new_run.append(text_el)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def paragraph_bottom_border(p, color=RULE, size="6", space="1"):
    border = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)
    border.append(bottom)
    p._p.get_or_add_pPr().append(border)


def section_heading(doc, text, before=10):
    p = doc.add_paragraph()
    style_para(p, before=before, after=5, line=1.0, keep_next=True)
    add_text(p, text.upper(), size=11.4, color=ACCENT, bold=True)
    paragraph_bottom_border(p)
    return p


def bullet(doc, text, size=9.8, after=3):
    p = doc.add_paragraph()
    style_para(p, before=0, after=after, line=1.08)
    p.paragraph_format.left_indent = Inches(0.22)
    p.paragraph_format.first_line_indent = Inches(-0.14)
    add_text(p, "- ", size=size)
    add_text(p, text, size=size)
    return p


def label_line(doc, label, value, size=9.8, after=3, keep_next=False):
    p = doc.add_paragraph()
    style_para(p, before=0, after=after, line=1.08, keep_next=keep_next)
    add_text(p, f"{label}: ", size=size, bold=True)
    add_text(p, value, size=size)
    return p


def add_header(doc):
    name = doc.add_paragraph()
    name.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_para(name, before=0, after=1, line=1.0)
    add_text(name, "Omar Ramadan Abdelfattah", size=22, color=ACCENT, bold=True)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_para(title, before=0, after=3, line=1.0)
    add_text(title, "Laravel Backend Developer | Full Stack Developer", size=11.7, color=MUTED, bold=True)

    contact = doc.add_paragraph()
    contact.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_para(contact, before=0, after=8, line=1.0)
    add_text(contact, "Banha, Egypt | +20 101 207 7945 | ", size=9.8)
    add_hyperlink(contact, "or455510@gmail.com", "mailto:or455510@gmail.com", size=9.8)
    add_text(contact, " | ", size=9.8)
    add_hyperlink(contact, "LinkedIn", "https://www.linkedin.com/in/omar-ramadan-4556b930a", size=9.8)
    add_text(contact, " | ", size=9.8)
    add_hyperlink(contact, "GitHub", "https://github.com/or455510", size=9.8)


def add_project(doc, name, tech, overview, bullets, featured=False):
    title_size = 10.9 if featured else 10.5
    body_size = 9.75 if featured else 9.65
    p = doc.add_paragraph()
    style_para(p, before=5 if featured else 4, after=1, line=1.0, keep_next=True)
    add_text(p, name, size=title_size, bold=True)

    if overview:
        o = doc.add_paragraph()
        style_para(o, before=0, after=2, line=1.08, keep_next=True)
        add_text(o, overview, size=body_size, color=BLACK)

    label_line(doc, "Technologies", tech, size=body_size, after=3, keep_next=True)
    for item in bullets:
        bullet(doc, item, size=body_size, after=2.5 if featured else 2)


def add_summary(doc):
    section_heading(doc, "Professional Summary", before=0)
    p = doc.add_paragraph()
    style_para(p, before=0, after=6, line=1.10)
    add_text(
        p,
        "Laravel Backend Developer and Information Systems graduate with hands-on experience building full-stack web applications using Laravel, PHP, MySQL, React.js, Angular, and RESTful APIs. Experienced in developing e-commerce and healthcare management systems, including authentication, role-based authorization, admin dashboards, product and order management, medication tracking, notifications, and database-driven workflows. Strong understanding of MVC architecture, modular application structure, object-oriented programming, database design, responsive interfaces, debugging, and clean, maintainable code. Able to collaborate within development teams, analyze real-world requirements, troubleshoot application issues, and contribute throughout the software development lifecycle.",
        size=9.65,
    )


def add_skills(doc):
    section_heading(doc, "Technical Skills", before=8)
    label_line(doc, "Backend", "PHP, Laravel 12, MVC Architecture, RESTful APIs, Authentication, Authorization, Role-Based Access Control, Middleware, Validation, Eloquent ORM, Blade, CRUD Operations, Object-Oriented Programming", size=9.55, after=2)
    label_line(doc, "Frontend", "HTML5, CSS3, JavaScript ES6+, React.js, Angular, Bootstrap, AJAX, Responsive Web Design", size=9.55, after=2)
    label_line(doc, "Database", "MySQL, Database Design, Database Relationships, Migrations, Seeders, Query Optimization, Data Validation", size=9.55, after=2)
    label_line(doc, "Tools & Practices", "Git, GitHub, Postman, Composer, NPM, VS Code, Basic Linux, Deployment Basics, SDLC, Clean Code, Modular Architecture, Debugging, Software Testing Basics", size=9.55, after=5)


def add_featured_projects(doc):
    section_heading(doc, "Featured Projects", before=8)
    add_project(
        doc,
        "Nova - Modular E-Commerce Platform",
        "Laravel 12, PHP, MySQL, Blade, Bootstrap, JavaScript, Git",
        "Full e-commerce platform built with Laravel 12 and a modular application structure for maintainable product, order, and administrative workflows.",
        [
            "Developed a complete Laravel 12 e-commerce system with modular organization, MVC architecture, object-oriented programming, and clean-code practices.",
            "Built dynamic product, category, order, catalog-browsing, product-detail, cart, wishlist, and customer-facing store workflows.",
            "Implemented authentication, authorization, middleware, validation, database relationships, migrations, and organized seeders.",
            "Created a dedicated Admin Dashboard for product, category, order, image, and application-content management.",
            "Developed secure product image-handling and file-storage workflows for database-driven storefront assets.",
            "Built reusable Blade components and responsive storefront and administrative interfaces with Bootstrap and JavaScript.",
        ],
        featured=True,
    )
    add_project(
        doc,
        "Riva - Smart Healthcare Monitoring Platform",
        "Laravel, Angular, MySQL, RESTful APIs, Git",
        "Healthcare management platform connecting patients, doctors, caregivers, and administrators through role-based workflows and RESTful API integration.",
        [
            "Collaborated on backend and workflow development for a healthcare platform with role-based access for patients, doctors, caregivers, and administrators.",
            "Contributed to medication schedules, individual dose confirmation, missed-dose tracking, appointments, medical reports, notifications, and user relationships.",
            "Developed and supported RESTful API integration between the Laravel backend and Angular frontend.",
            "Worked with authentication, authorization, role-based dashboards, validation, database relationships, and scheduled application processes.",
            "Supported email-notification and medication-reminder workflows for patients and caregivers.",
            "Participated in debugging, database seeding, testing, troubleshooting, and improving end-to-end healthcare workflows.",
        ],
        featured=True,
    )


def add_page_two(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    section_heading(doc, "Additional Projects", before=0)
    add_project(
        doc,
        "React E-Commerce Frontend",
        "React.js, JavaScript, HTML5, CSS3, Bootstrap",
        "Responsive e-commerce frontend focused on reusable components, product browsing, and clear store navigation.",
        [
            "Developed a responsive e-commerce interface using React.js, JavaScript, Bootstrap, and reusable UI components.",
            "Built product-browsing and store-interface workflows focused on usability, clear navigation, and visual consistency.",
            "Ensured responsive behavior and consistent presentation across desktop and mobile devices.",
        ],
    )
    add_project(
        doc,
        "Social Media Comment System",
        "Laravel, PHP, MySQL, AJAX, JavaScript",
        "Interactive Laravel comment module with database-backed user interaction and asynchronous updates.",
        [
            "Built an interactive database-driven comment system using Laravel, PHP, MySQL, AJAX, and JavaScript.",
            "Implemented dynamic comment updates without full page reloads to improve interaction flow.",
            "Added authentication and user-interaction workflows for creating and managing comments.",
        ],
    )
    add_project(
        doc,
        "Space Exploration Website",
        "HTML, CSS, JavaScript",
        "Educational website developed with a team to present space-related content through responsive pages.",
        [
            "Collaborated with a development team to create an educational website presenting space-related content.",
            "Contributed to responsive interface development, page implementation, and successful team delivery.",
            "Received the Best Team Project award for the completed team project.",
        ],
    )

    section_heading(doc, "Professional Experience", before=9)
    role = doc.add_paragraph()
    style_para(role, before=0, after=2, line=1.0, keep_next=True)
    add_text(role, "Freelance Full Stack Developer", size=10.7, bold=True)
    add_text(role, " | Remote | ", size=10.0, color=MUTED)
    add_text(role, "January 2024 - Present", size=10.0, color=MUTED, bold=True)

    for item in [
        "Developed responsive, database-driven web applications using Laravel, PHP, MySQL, React.js, and modern JavaScript.",
        "Built e-commerce features including product catalogs, categories, shopping carts, wishlists, orders, and administrative management.",
        "Implemented authentication, authorization, validation, database relationships, RESTful API integration, and secure image-handling workflows.",
        "Designed reusable frontend components and responsive interfaces for desktop and mobile devices.",
        "Used Git and GitHub for source-code management, version control, and team collaboration.",
        "Applied MVC architecture, modular organization, debugging, testing, and clean-code practices during development.",
        "Participated in requirements analysis, database design, development, troubleshooting, and deployment preparation.",
    ]:
        bullet(doc, item, size=9.65, after=2)

    section_heading(doc, "Education", before=9)
    edu = doc.add_paragraph()
    style_para(edu, before=0, after=1.5, line=1.08)
    add_text(edu, "Bachelor's Degree in Information Systems", size=9.8, bold=True)
    add_text(edu, " | Graduated: 2026 | GPA: 3.60 / 4.00", size=9.8)
    edu_school = doc.add_paragraph()
    style_para(edu_school, before=0, after=5, line=1.08)
    add_text(edu_school, "El Wadi High Institute | Affiliated with Ain Shams University", size=9.7)

    section_heading(doc, "Certifications", before=7)
    for item in ["ICDL Certificate", "Front-End Development Course", "Computer Handling Certificate"]:
        bullet(doc, item, size=9.6, after=1.5)

    section_heading(doc, "Languages", before=7)
    label_line(doc, "Arabic", "Native", size=9.7, after=1.5)
    label_line(doc, "English", "Intermediate - Technical Reading and Documentation", size=9.7, after=0)


def apply_core_styles(doc):
    for section in doc.sections:
        section.page_width = Inches(8.5)
        section.page_height = Inches(11)
        section.top_margin = Inches(0.55)
        section.bottom_margin = Inches(0.55)
        section.left_margin = Inches(0.65)
        section.right_margin = Inches(0.65)
        section.header_distance = Inches(0.3)
        section.footer_distance = Inches(0.3)

    normal = doc.styles["Normal"]
    normal.font.name = FONT
    normal._element.rPr.rFonts.set(qn("w:ascii"), FONT)
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), FONT)
    normal.font.size = Pt(10)
    normal.font.color.rgb = BLACK
    normal.paragraph_format.space_after = Pt(4)
    normal.paragraph_format.line_spacing = 1.08


def build():
    OUT.mkdir(exist_ok=True)
    doc = Document()
    apply_core_styles(doc)
    add_header(doc)
    add_summary(doc)
    add_skills(doc)
    add_featured_projects(doc)
    add_page_two(doc)
    apply_core_styles(doc)
    doc.save(DOCX)


if __name__ == "__main__":
    build()
    print(DOCX)
