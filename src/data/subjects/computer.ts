import { SubjectData } from '../../types';

export const COMPUTER_SUBJECT: SubjectData = {
  id: 'computer',
  name: 'Computer Knowledge',
  weightage_qs: 10,
  weightage_marks: 30,
  notes: [
    {
      chapter: 'Chapter 1: Computer Fundamentals, CPU & Memory',
      content:
        '• CPU (Central Processing Unit): Brain of the computer; consists of ALU (Arithmetic Logic Unit), CU (Control Unit), and Registers.\n• RAM (Random Access Memory): Volatile (temporary) primary memory — data is lost when power turns off.\n• ROM (Read Only Memory): Non-volatile (permanent) memory that stores boot instructions (BIOS).\n• Storage Units: 1 Byte = 8 bits | 1 KB = 1024 Bytes | 1 MB = 1024 KB | 1 GB = 1024 MB | 1 TB = 1024 GB.\n• Input Devices: Keyboard, Mouse, Scanner, Microphone, Webcam, Barcode Reader.\n• Output Devices: Monitor, Printer, Speaker, Projector, Plotter.\n• Cache Memory: Fastest small memory placed close to the CPU to speed up processing.',
    },
    {
      chapter: 'Chapter 2: MS Office & Essential Keyboard Shortcuts',
      content:
        '• Ctrl + C: Copy | Ctrl + V: Paste | Ctrl + X: Cut | Ctrl + Z: Undo | Ctrl + Y: Redo.\n• Ctrl + A: Select All | Ctrl + S: Save | Ctrl + P: Print | Ctrl + F: Find | Ctrl + N: New Document.\n• Ctrl + B: Bold | Ctrl + I: Italic | Ctrl + U: Underline.\n• File Extensions: MS Word (.docx), MS Excel (.xlsx), MS PowerPoint (.pptx), Portable Document (.pdf).\n• MS Excel Basics: Every formula starts with an "=" sign (e.g., =SUM(A1:A5), =AVERAGE(B1:B10)).\n• F2: Rename selected file | F5: Refresh webpage or start PowerPoint slideshow | Alt + Tab: Switch open apps.',
    },
    {
      chapter: 'Chapter 3: Operating Systems, Internet & Cyber Safety',
      content:
        '• Operating System (OS): Manages hardware & software (e.g., Windows, Linux, Android, macOS, iOS).\n• Network Types: LAN (Local Area Network — office/home), MAN (Metropolitan — city), WAN (Wide Area Network — Internet).\n• Key Terms: WWW (World Wide Web), HTTP / HTTPS (Hypertext Transfer Protocol Secure — lock icon), URL (Uniform Resource Locator), IP Address.\n• Cyber Safety: Never share OTPs or passwords; phishing uses fake emails/links to steal credentials.\n• Malware Types: Virus, Worm, Trojan Horse, Ransomware, Spyware — protect using updated Antivirus and Firewalls.\n• Email Basics: CC (Carbon Copy — visible recipients), BCC (Blind Carbon Copy — hidden recipients).',
    },
  ],
  questions: [
    {
      q: 'Which of the following is a volatile memory?',
      options: ['ROM', 'Hard Disk', 'RAM', 'Pen Drive'],
      answer: 'RAM',
      explanation:
        'RAM (Random Access Memory) is volatile memory because it loses all stored data as soon as the power supply is turned off. ROM and Hard Disk are non-volatile.',
    },
    {
      q: "What is the shortcut key to 'Undo' the last action in MS Word?",
      options: ['Ctrl + Y', 'Ctrl + Z', 'Ctrl + U', 'Ctrl + X'],
      answer: 'Ctrl + Z',
      explanation:
        "'Ctrl + Z' is used to Undo the last action, while 'Ctrl + Y' is used to Redo.",
    },
    {
      q: 'Which component is called the "Brain of the Computer"?',
      options: ['RAM', 'Hard Disk', 'CPU', 'Monitor'],
      answer: 'CPU',
      explanation:
        'The CPU (Central Processing Unit) executes all instructions, calculations (ALU), and control operations (CU), earning it the title "Brain of the Computer".',
    },
    {
      q: 'How many bits make 1 Byte?',
      options: ['4 bits', '8 bits', '16 bits', '1024 bits'],
      answer: '8 bits',
      explanation:
        '1 Byte equals 8 bits. Half a byte (4 bits) is called a nibble.',
    },
    {
      q: 'Which of the following is an Input Device?',
      options: ['Printer', 'Monitor', 'Scanner', 'Speaker'],
      answer: 'Scanner',
      explanation:
        'A Scanner sends image/document data into the computer (input device). Printer, Monitor, and Speaker are output devices.',
    },
    {
      q: 'What is the standard file extension of a modern Microsoft Excel workbook?',
      options: ['.docx', '.xlsx', '.pptx', '.txt'],
      answer: '.xlsx',
      explanation:
        'Excel uses .xlsx, Word uses .docx, and PowerPoint uses .pptx.',
    },
    {
      q: 'In MS Excel, every formula must begin with which symbol?',
      options: ['#', '@', '=', '$'],
      answer: '=',
      explanation:
        'All Excel formulas and functions (like =SUM(A1:A5)) must begin with the equals sign (=).',
    },
    {
      q: 'What does "LAN" stand for in computer networking?',
      options: ['Large Area Network', 'Local Area Network', 'Line Access Node', 'Linked Automated Network'],
      answer: 'Local Area Network',
      explanation:
        'LAN (Local Area Network) connects devices within a limited area like a home, office, or school. WAN covers wide global areas like the Internet.',
    },
    {
      q: 'What does the "S" stand for in "HTTPS"?',
      options: ['Server', 'System', 'Secure', 'Standard'],
      answer: 'Secure',
      explanation:
        'HTTPS stands for Hypertext Transfer Protocol Secure, indicating encrypted communication between your browser and the website.',
    },
    {
      q: 'In Email, which field hides the recipient’s email address from other recipients?',
      options: ['To', 'CC', 'BCC', 'Subject'],
      answer: 'BCC',
      explanation:
        'BCC (Blind Carbon Copy) sends a copy of the email without revealing those addresses to other recipients. CC addresses are visible to everyone.',
    },
  ],
};
