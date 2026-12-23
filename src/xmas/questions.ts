// The West Ham penalties: their last five home games before Christmas 2026 and the Boxing Day
// fixture. Results checked on 2026-12-22 against vavel.com and 11v11.com (they agree).
// The personal penalties are sealed separately (sealed.ts).

export interface Question {
  q: string;
  /** The right answer is always first here; the shootout shuffles them. */
  options: [string, string, string, string];
  answer: 0;
  /** Shown after the kick. */
  fact?: string;
}

const q = (text: string, right: string, wrong: [string, string, string], fact?: string): Question =>
  ({ q: text, options: [right, ...wrong], answer: 0, fact });

export const WEST_HAM: Question[] = [
  q("West Ham's last home game before Christmas was a 2-0 win on 12 December. Who did they beat?",
    "Bristol City", ["Birmingham City", "Stoke City", "Norwich City"], "West Ham 2-0 Bristol City, 12 December."),
  q("Middlesbrough came to the London Stadium on 8 December. What was the score?",
    "West Ham 0-2 Middlesbrough", ["West Ham 2-0 Middlesbrough", "West Ham 1-1 Middlesbrough", "West Ham 2-2 Middlesbrough"],
    "A 2-0 defeat. Moving on."),
  q("Which team did West Ham beat 1-0 at home on 28 November?",
    "Stoke City", ["Preston North End", "Portsmouth", "Blackburn Rovers"], "West Ham 1-0 Stoke City."),
  q("West Ham v Preston North End at home, 21 November. How did it end?",
    "1-1", ["2-1 to West Ham", "0-1 to Preston", "3-3"], "Honours even: 1-1."),
  q("Which side won 3-1 at the London Stadium on 31 October?",
    "West Bromwich Albion", ["Southampton", "Swansea City", "Queens Park Rangers"], "West Ham 1-3 West Brom. Spooky."),
  q("Of West Ham's last five home games, how many did they win?",
    "2", ["1", "3", "4"], "Two wins (Stoke and Bristol City), a draw and two defeats."),
  q("Who are West Ham at home to on Boxing Day?",
    "Norwich City", ["Southampton", "Bristol City", "Swansea City"], "Norwich City, 3pm, 26 December."),
];
