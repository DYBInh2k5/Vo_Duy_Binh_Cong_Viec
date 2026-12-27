import { jsPDF } from 'jspdf';
import { PERSONAL_INFO, EXPERIENCE, SKILLS } from '../constants';

// Strip Vietnamese accents for PDF compatibility inside jsPDF built-in helvetica
const removeAccents = (str: string): string => {
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
};

export const generateResumePDF = () => {
    const doc = new jsPDF();
    const primaryColor = '#D02020'; // Bauhaus Red
    const secondaryColor = '#2850CE'; // Bauhaus Blue
    const black = '#1C1B1B';

    // Helper for Bauhaus Style
    const bauhausRect = (x: number, y: number, w: number, h: number, color: string) => {
        doc.setFillColor(color);
        doc.rect(x, y, w, h, 'F');
    };

    // Header
    bauhausRect(0, 0, 210, 40, black);
    doc.setTextColor('#FFFFFF');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(30);
    doc.text(removeAccents(PERSONAL_INFO.fullName).toUpperCase(), 15, 25);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('IT PM / BA / PO  //  FULL-STACK & FLUTTER  //  AI & AUTOMATION', 15, 33);

    // Contact Info Bar
    bauhausRect(0, 40, 210, 10, primaryColor);
    doc.setTextColor('#FFFFFF');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    // Ensure all contact texts are stripped of special accented characters
    const contactText = removeAccents(`${PERSONAL_INFO.email}  |  ${PERSONAL_INFO.phone}  |  ${PERSONAL_INFO.location}`);
    doc.text(contactText, 15, 46);

    // Main Content
    let y = 58;
    doc.setTextColor(black);

    // Education & Credentials
    doc.setFontSize(12);
    doc.text('EDUCATION & CREDENTIALS', 15, y);
    bauhausRect(15, y + 2, 50, 1, secondaryColor);
    y += 9;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text(removeAccents(PERSONAL_INFO.education), 15, y);
    doc.setFont('helvetica', 'normal');
    doc.text(`GPA: ${PERSONAL_INFO.gpa}  |  Expected Graduation: ${PERSONAL_INFO.expectedGraduation}`, 195, y, { align: 'right' });
    y += 5;
    doc.setFontSize(8);
    doc.text(removeAccents(`Languages: ${PERSONAL_INFO.languages.join(' | ')}  |  Certifications: ${PERSONAL_INFO.certifications.join(', ')}`), 15, y);
    y += 4;
    doc.text(`Portfolio: ${PERSONAL_INFO.socials.portfolio}  |  CV Hub: ${PERSONAL_INFO.socials.cvHub}`, 15, y);
    y += 10;

    // Work Experience
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('WORK EXPERIENCE', 15, y);
    bauhausRect(15, y + 2, 50, 1, secondaryColor);
    y += 12;

    EXPERIENCE.forEach((exp) => {
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(removeAccents(exp.role).toUpperCase(), 15, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(primaryColor);
        doc.text(removeAccents(exp.company).toUpperCase(), 195, y, { align: 'right' });
        
        y += 5;
        doc.setTextColor(black);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text(exp.period, 15, y);
        
        y += 5;
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(removeAccents(exp.description), 180);
        doc.text(lines, 15, y);
        y += (lines.length * 4) + 8;
    });

    // Skills
    if (y > 225) {
        doc.addPage();
        y = 20;
    }
    y += 6;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SKILLS & TECH STACK', 15, y);
    bauhausRect(15, y + 2, 50, 1, primaryColor);
    y += 12;

    const skillGroups: Array<[string, string[]]> = [
        ['PM / BA / PO:', SKILLS.pm_ba],
        ['DEV STACK:', SKILLS.tech],
        ['AI & AUTO:', SKILLS.ai],
        ['QA / DATA:', SKILLS.qa_data]
    ];

    skillGroups.forEach(([label, items]) => {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(label, 15, y);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(removeAccents(items.join(', ')), 150);
        doc.text(lines, 45, y);
        y += (lines.length * 4.5) + 4;
    });

    // Save
    doc.save(`VO_DUY_BINH_RESUME_${Date.now()}.pdf`);
};
