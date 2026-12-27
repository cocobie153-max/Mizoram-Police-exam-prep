import { SubjectData } from '../../types';

export const MATHEMATICS_SUBJECT: SubjectData = {
  id: 'mathematics',
  name: 'Mathematics',
  weightage_qs: 25,
  weightage_marks: 75,
  formulas: [
    {
      topic: 'Chapter 1: Number System, HCF & LCM',
      formula_list: [
        'Product Rule: HCF × LCM = First Number × Second Number',
        'Divisible by 3 or 9: Sum of all digits divisible by 3 or 9',
        'Divisible by 4: Last 2 digits divisible by 4',
        'Divisible by 11: (Sum of odd-place digits) − (Sum of even-place digits) = 0 or multiple of 11',
        'Sum of first n natural numbers = n(n + 1) / 2',
      ],
      shortcuts: [
        'Unit digit cycles repeat every 4 powers (e.g., 2, 4, 8, 6 for powers of 2).',
        'Dividend = (Divisor × Quotient) + Remainder.',
      ],
    },
    {
      topic: 'Chapter 2: Percentage',
      formula_list: [
        'Percentage = (Part / Whole) × 100',
        'Percentage Change = ((New − Old) / Old) × 100',
        'Reversibility Rule: x% of y = y% of x',
        'Successive % Change = a + b + (a × b) / 100',
        'If price rises by R%, reduce usage by = (R / (100 + R)) × 100%',
      ],
      shortcuts: [
        'Quick fractions: 1/4 = 25%, 1/5 = 20%, 1/8 = 12.5%, 1/3 = 33.33%.',
        'For 10% of any number, simply shift the decimal point one place left.',
      ],
    },
    {
      topic: 'Chapter 3: Profit, Loss & Discount',
      formula_list: [
        'Profit = Selling Price (SP) − Cost Price (CP)',
        'Profit % = (Profit / CP) × 100',
        'Loss % = (Loss / CP) × 100',
        'SP = CP × (100 + Profit%) / 100',
        'Discount % = (Discount / Marked Price) × 100',
      ],
      shortcuts: [
        'Selling two items at the same SP, one at x% gain and one at x% loss, always gives a Loss of (x² / 100)%.',
        'Discount is always calculated on Marked Price (MP), never on Cost Price.',
      ],
    },
    {
      topic: 'Chapter 4: Simple & Compound Interest',
      formula_list: [
        'Simple Interest (SI) = (P × R × T) / 100',
        'Amount (A) = P + SI',
        'Compound Interest Amount (A) = P × (1 + R/100)^T',
        'CI = A − P',
        'Diff between CI & SI for 2 years = P × (R / 100)²',
      ],
      shortcuts: [
        'If a sum doubles in T years at SI, rate R = 100 / T %.',
        'For half-yearly compounding: double the time (2T) and halve the rate (R/2).',
      ],
    },
    {
      topic: 'Chapter 5: Ratio, Proportion & Partnership',
      formula_list: [
        'Proportion Rule: a : b :: c : d  ⇒  a × d = b × c',
        'Mean Proportional of a and b = √(a × b)',
        'Third Proportional to a and b = b² / a',
        'Partnership Profit Ratio = (Investment₁ × Time₁) : (Investment₂ × Time₂)',
      ],
      shortcuts: [
        'To split N in ratio a : b, first share = N × a / (a + b).',
      ],
    },
    {
      topic: 'Chapter 6: Average & Ages',
      formula_list: [
        'Average = Sum of all observations / Number of observations',
        'Sum = Average × Number of observations',
        'Average Speed (equal distances) = (2 × x × y) / (x + y)',
        'Age difference between two people always stays constant over time',
      ],
      shortcuts: [
        'Average of consecutive numbers = (First term + Last term) / 2.',
        'If everyone in a group ages by k years, the average age also increases by k years.',
      ],
    },
    {
      topic: 'Chapter 7: Time & Work, Pipes & Cisterns',
      formula_list: [
        'If A finishes work in x days, A’s 1-day work = 1 / x',
        'Together (A + B) time = (x × y) / (x + y) days',
        'Chain Rule: (M₁ × D₁ × H₁) / W₁ = (M₂ × D₂ × H₂) / W₂',
        'Inlet (fill x hrs) & Outlet (empty y hrs) together = 1/x − 1/y per hr',
      ],
      shortcuts: [
        'LCM Method: Assume total work = LCM of days to avoid fractions completely.',
      ],
    },
    {
      topic: 'Chapter 8: Time, Speed & Distance, Trains & Boats',
      formula_list: [
        'Speed = Distance / Time',
        'Convert km/hr to m/s: Multiply by 5 / 18',
        'Convert m/s to km/hr: Multiply by 18 / 5',
        'Relative Speed: Same direction = (S₁ − S₂) | Opposite = (S₁ + S₂)',
        'Boat Speed: Downstream = u + v | Upstream = u − v',
      ],
      shortcuts: [
        'Train crossing a pole/man covers distance = Train length.',
        'Train crossing a platform covers distance = Train length + Platform length.',
      ],
    },
    {
      topic: 'Chapter 9: Mensuration 2D & 3D',
      formula_list: [
        'Square: Area = a² | Perimeter = 4a',
        'Rectangle: Area = l × b | Perimeter = 2(l + b)',
        'Triangle: Area = ½ × b × h | Circle: Area = πr², Circumference = 2πr',
        'Cube: Volume = a³ | Surface Area = 6a²',
        'Cuboid: Volume = l × b × h | TSA = 2(lb + bh + hl)',
        'Cylinder: Volume = πr²h | Cone: Volume = ⅓πr²h | Sphere: Volume = ⁴⁄₃πr³',
      ],
      shortcuts: [
        'Use π = 22/7 when radius is a multiple of 7 for instant cancellation.',
        'Diagonal of square = a√2; Diagonal of rectangle = √(l² + b²).',
      ],
    },
  ],
  questions: [
    {
      q: 'The HCF and LCM of two numbers are 12 and 72 respectively. If one number is 24, find the other number.',
      options: ['28', '32', '36', '48'],
      answer: '36',
      explanation:
        'Step 1: Recall formula: HCF × LCM = First Number × Second Number.\nStep 2: Substitute values: 12 × 72 = 24 × Second Number.\nStep 3: Second Number = (12 × 72) / 24 = 864 / 24 = 36.',
    },
    {
      q: 'Which of the following numbers is completely divisible by 9?',
      options: ['4,523', '6,318', '7,241', '5,182'],
      answer: '6,318',
      explanation:
        'Step 1: Divisibility rule for 9: the sum of digits must be divisible by 9.\nStep 2: Check 6,318: 6 + 3 + 1 + 8 = 18.\nStep 3: Since 18 is divisible by 9 (18 ÷ 9 = 2), 6,318 is divisible by 9.',
    },
    {
      q: 'Find the sum of the first 20 natural numbers (1 + 2 + 3 + … + 20).',
      options: ['190', '200', '210', '220'],
      answer: '210',
      explanation:
        'Step 1: Use formula: Sum = n(n + 1) / 2.\nStep 2: Substitute n = 20: Sum = (20 × 21) / 2.\nStep 3: Simplify: 10 × 21 = 210.',
    },
    {
      q: 'What is 25% of 480?',
      options: ['100', '110', '120', '140'],
      answer: '120',
      explanation:
        'Step 1: Convert percentage to fraction: 25% = 25/100 = 1/4.\nStep 2: Multiply by 480: (1/4) × 480 = 120.\nStep 3: Verify: 120 × 4 = 480.',
    },
    {
      q: 'A number is increased by 20% and then decreased by 20%. What is the net percentage change?',
      options: ['0% (No change)', '4% decrease', '4% increase', '2% decrease'],
      answer: '4% decrease',
      explanation:
        'Step 1: Use successive % formula: a + b + (ab / 100).\nStep 2: Put a = +20 and b = −20: 20 − 20 + (20 × −20) / 100.\nStep 3: Simplify: 0 − 400/100 = −4%, which means a 4% decrease.',
    },
    {
      q: 'If 15% of a number is 90, what is the number?',
      options: ['450', '540', '600', '750'],
      answer: '600',
      explanation:
        'Step 1: Let the number be x. Then (15 / 100) × x = 90.\nStep 2: Solve for x: x = (90 × 100) / 15.\nStep 3: Simplify: 90 ÷ 15 = 6, so x = 6 × 100 = 600.',
    },
    {
      q: 'A shopkeeper buys a watch for ₹800 and sells it for ₹1,000. Find his profit percentage.',
      options: ['20%', '25%', '15%', '30%'],
      answer: '25%',
      explanation:
        'Step 1: Identify Cost Price (CP) = ₹800 and Selling Price (SP) = ₹1,000.\nStep 2: Calculate Profit = SP − CP = 1000 − 800 = ₹200.\nStep 3: Apply Formula: Profit % = (Profit / CP) × 100 = (200 / 800) × 100 = 25%.',
    },
    {
      q: 'A shirt has a Marked Price of ₹1,200 and is sold at a discount of 15%. Find its Selling Price.',
      options: ['₹1,000', '₹1,020', '₹1,050', '₹1,080'],
      answer: '₹1,020',
      explanation:
        'Step 1: Calculate Discount = 15% of ₹1,200 = (15 / 100) × 1200 = ₹180.\nStep 2: Selling Price (SP) = Marked Price − Discount.\nStep 3: SP = 1200 − 180 = ₹1,020.',
    },
    {
      q: 'By selling a cycle for ₹1,800, a man loses 10%. What was its Cost Price?',
      options: ['₹1,980', '₹2,000', '₹2,100', '₹2,200'],
      answer: '₹2,000',
      explanation:
        'Step 1: At 10% loss, SP = 90% of CP.\nStep 2: So (90 / 100) × CP = 1,800.\nStep 3: CP = (1800 × 100) / 90 = ₹2,000.',
    },
    {
      q: 'Find the Simple Interest on ₹5,000 at 8% per annum for 3 years.',
      options: ['₹1,000', '₹1,200', '₹1,400', '₹1,500'],
      answer: '₹1,200',
      explanation:
        'Step 1: Formula: SI = (P × R × T) / 100.\nStep 2: Substitute P = 5000, R = 8, T = 3: SI = (5000 × 8 × 3) / 100.\nStep 3: Simplify: 50 × 24 = ₹1,200.',
    },
    {
      q: 'What is the Compound Interest on ₹10,000 at 10% per annum for 2 years compounded annually?',
      options: ['₹2,000', '₹2,050', '₹2,100', '₹2,200'],
      answer: '₹2,100',
      explanation:
        'Step 1: Formula: Amount A = P(1 + R/100)^T = 10000 × (1.1)².\nStep 2: Calculate A = 10000 × 1.21 = ₹12,100.\nStep 3: CI = A − P = 12100 − 10000 = ₹2,100.',
    },
    {
      q: 'In how many years will ₹4,000 double itself at 10% per annum Simple Interest?',
      options: ['8 years', '10 years', '12 years', '5 years'],
      answer: '10 years',
      explanation:
        'Step 1: To double ₹4,000, SI earned must equal ₹4,000.\nStep 2: Formula: T = (SI × 100) / (P × R) = (4000 × 100) / (4000 × 10).\nStep 3: Simplify: T = 100 / 10 = 10 years.',
    },
    {
      q: 'Find the mean proportional between 9 and 16.',
      options: ['10', '12', '14', '15'],
      answer: '12',
      explanation:
        'Step 1: Formula: Mean Proportional = √(a × b).\nStep 2: Substitute a = 9 and b = 16: √(9 × 16) = √144.\nStep 3: √144 = 12.',
    },
    {
      q: '₹720 is divided between A and B in the ratio 4 : 5. Find B’s share.',
      options: ['₹320', '₹360', '₹400', '₹420'],
      answer: '₹400',
      explanation:
        'Step 1: Sum of ratio parts = 4 + 5 = 9.\nStep 2: B’s share = (5 / 9) × 720.\nStep 3: Simplify: 720 ÷ 9 = 80; 5 × 80 = ₹400.',
    },
    {
      q: 'A and B start a business with ₹20,000 and ₹30,000 respectively. Out of a profit of ₹10,000, what is A’s share?',
      options: ['₹3,000', '₹4,000', '₹5,000', '₹6,000'],
      answer: '₹4,000',
      explanation:
        'Step 1: Ratio of investments = 20000 : 30000 = 2 : 3.\nStep 2: Total parts = 2 + 3 = 5.\nStep 3: A’s share = (2 / 5) × 10,000 = ₹4,000.',
    },
    {
      q: 'The average of 5 numbers is 24. If one number is excluded, the average becomes 20. What is the excluded number?',
      options: ['36', '38', '40', '44'],
      answer: '40',
      explanation:
        'Step 1: Sum of 5 numbers = 5 × 24 = 120.\nStep 2: Sum of remaining 4 numbers = 4 × 20 = 80.\nStep 3: Excluded number = 120 − 80 = 40.',
    },
    {
      q: 'The present ages of a father and son are in the ratio 4 : 1. If the sum of their ages is 50 years, find the son’s present age.',
      options: ['8 years', '10 years', '12 years', '15 years'],
      answer: '10 years',
      explanation:
        'Step 1: Let ages be 4x and x.\nStep 2: 4x + x = 50 ⇒ 5x = 50 ⇒ x = 10.\nStep 3: Son’s present age = x = 10 years.',
    },
    {
      q: 'A can finish a work in 10 days and B can finish the same work in 15 days. In how many days will they finish it working together?',
      options: ['5 days', '6 days', '7 days', '8 days'],
      answer: '6 days',
      explanation:
        'Step 1: Use combined time formula: (x × y) / (x + y).\nStep 2: Substitute x = 10, y = 15: (10 × 15) / (10 + 15) = 150 / 25.\nStep 3: Simplify: 150 ÷ 25 = 6 days.',
    },
    {
      q: 'If 12 men can dig a trench in 8 days, how many days will 16 men take to dig the same trench?',
      options: ['4 days', '5 days', '6 days', '7 days'],
      answer: '6 days',
      explanation:
        'Step 1: Use M₁ × D₁ = M₂ × D₂.\nStep 2: Substitute values: 12 × 8 = 16 × D₂ ⇒ 96 = 16 × D₂.\nStep 3: D₂ = 96 / 16 = 6 days.',
    },
    {
      q: 'A tap fills a tank in 6 hours and a leak empties it in 12 hours. If both work together, how long will it take to fill the tank?',
      options: ['8 hours', '10 hours', '12 hours', '18 hours'],
      answer: '12 hours',
      explanation:
        'Step 1: Net part filled in 1 hour = 1/6 − 1/12.\nStep 2: Take LCM 12: (2 − 1) / 12 = 1/12.\nStep 3: Therefore, total time to fill the tank = 12 hours.',
    },
    {
      q: 'A train 150 meters long is running at a speed of 54 km/hr. How much time will it take to cross an electric pole?',
      options: ['8 seconds', '10 seconds', '12 seconds', '15 seconds'],
      answer: '10 seconds',
      explanation:
        'Step 1: Convert speed from km/hr to m/s.\nSpeed = 54 × (5/18) = 15 m/s.\nStep 2: Distance covered to cross a pole = Length of the train = 150 m.\nStep 3: Time = Distance / Speed = 150 / 15 = 10 seconds.',
    },
    {
      q: 'A boat moves downstream at 14 km/hr and upstream at 8 km/hr. Find the speed of the boat in still water.',
      options: ['10 km/hr', '11 km/hr', '12 km/hr', '3 km/hr'],
      answer: '11 km/hr',
      explanation:
        'Step 1: Formula: Speed in still water = (Downstream + Upstream) / 2.\nStep 2: Substitute values: (14 + 8) / 2 = 22 / 2.\nStep 3: Speed in still water = 11 km/hr.',
    },
    {
      q: 'Find the area of a circle whose radius is 7 cm (use π = 22/7).',
      options: ['44 cm²', '132 cm²', '154 cm²', '176 cm²'],
      answer: '154 cm²',
      explanation:
        'Step 1: Area of circle = πr².\nStep 2: Substitute π = 22/7 and r = 7: (22/7) × 7 × 7.\nStep 3: Cancel one 7: 22 × 7 = 154 cm².',
    },
    {
      q: 'What is the total surface area of a cube whose side length is 5 cm?',
      options: ['100 cm²', '125 cm²', '150 cm²', '175 cm²'],
      answer: '150 cm²',
      explanation:
        'Step 1: Formula: Total Surface Area (TSA) of a cube = 6a².\nStep 2: Substitute a = 5: TSA = 6 × (5 × 5) = 6 × 25.\nStep 3: TSA = 150 cm².',
    },
    {
      q: 'A rectangular ground is 40 m long and 25 m wide. Find its perimeter.',
      options: ['65 m', '100 m', '120 m', '130 m'],
      answer: '130 m',
      explanation:
        'Step 1: Formula: Perimeter of rectangle = 2(length + breadth).\nStep 2: Substitute l = 40 and b = 25: 2 × (40 + 25) = 2 × 65.\nStep 3: Perimeter = 130 m.',
    },
  ],
};
