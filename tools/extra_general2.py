"""Third batch of general and West Ham questions (2026-11-30), appended after Q2 in build_questions.py.
Entry: (category, difficulty 1-3, question, correct, [3 wrong], explanation, source_url).
Written only from facts read on the source page on 2026-11-30. This batch leans towards easy questions,
because the general bank had far fewer easy questions than medium or hard ones."""
W = "https://en.wikipedia.org/wiki/"
S1415 = W+"2014%E2%80%9315_Premier_League"

Q3 = []
Q3 += [
# ---------- 2014-15 season ----------
("titles",1,"Which club won the 2014-15 Premier League?","Chelsea",["Manchester City","Arsenal","Manchester United"],"It was Chelsea's fourth Premier League title and their first since 2010.",S1415),
("players",1,"Who was the Premier League Player of the Season for 2014-15?","Eden Hazard",["Sergio Agüero","Harry Kane","Diego Costa"],"He also won the PFA and FWA awards.",S1415),
("players",2,"Who won both the PFA Players' Player and FWA Footballer of the Year awards in 2015?","Eden Hazard",["Harry Kane","Sergio Agüero","Alexis Sánchez"],"Chelsea won the league by eight points.",S1415),
("goals",2,"Who was second in the 2014-15 Premier League scoring charts, with 21 goals?","Harry Kane",["Diego Costa","Charlie Austin","Alexis Sánchez"],"Agüero won the Golden Boot with 26.",S1415),
("managers",2,"Who did Tottenham appoint in May 2014 after sacking Tim Sherwood?","Mauricio Pochettino",["André Villas-Boas","Harry Redknapp","Ange Postecoglou"],"Pochettino joined from Southampton.",S1415),
("titles",2,"How many points did Chelsea finish with when winning the 2014-15 title?","87",["93","95","91"],"They won 26, drew 9 and lost just 3.",S1415),
("titles",2,"Where did Arsenal finish in 2014-15?","3rd",["2nd","4th","5th"],"They finished on 75 points.",S1415),
("titles",2,"Where did Liverpool finish in 2014-15?","6th",["4th","5th","8th"],"They finished on 62 points, behind Tottenham.",S1415),
("titles",3,"Which club finished 7th in 2014-15 on 60 points?","Southampton",["Swansea City","Stoke City","West Ham United"],"They qualified for the Europa League.",S1415),
("goals",2,"Which club scored the most Premier League goals in 2014-15, with 83?","Manchester City",["Chelsea","Arsenal","Manchester United"],"Champions Chelsea scored 73.",S1415),
("clubs",2,"Which of these clubs was promoted to the Premier League for 2014-15?","Leicester City",["Norwich City","Fulham","Cardiff City"],"Leicester, Burnley and QPR replaced Norwich, Fulham and Cardiff.",S1415),
("clubs",2,"Which club were relegated in 2015 with the worst goal difference in the league, -31?","Queens Park Rangers",["Burnley","Hull City","Aston Villa"],"QPR finished bottom on 30 points.",S1415),
("records",3,"Which Sunderland midfielder got the most yellow cards in 2014-15, with 14?","Lee Cattermole",["Jack Rodwell","Sebastian Larsson","Wes Brown"],"Five players shared the most red cards, with two each.",S1415),
("goals",3,"Sadio Mané scored a hat-trick as Southampton beat which club 6-1 in May 2015?","Aston Villa",["Sunderland","Newcastle United","Hull City"],"Southampton finished 7th.",S1415),
("goals",3,"Theo Walcott scored a hat-trick on the final day of 2014-15 against which club?","West Bromwich Albion",["Sunderland","Aston Villa","Hull City"],"Arsenal won 4-1.",S1415),
("goals",3,"Harry Kane scored a hat-trick as Tottenham beat which club 4-3 in March 2015?","Leicester City",["Aston Villa","Newcastle United","Swansea City"],"It was the first of many Kane hat-tricks.",S1415),
("goals",3,"Diego Costa's first Premier League hat-trick came in a 4-2 win over which club in September 2014?","Swansea City",["Everton","Burnley","Leicester City"],"Costa scored 20 league goals that season.",S1415),
("moments",3,"Chelsea won 5-0 away at which club in January 2015, the biggest away win of 2014-15?","Swansea City",["Sunderland","Aston Villa","Hull City"],"Southampton's 8-0 over Sunderland was the biggest home win.",S1415),
("moments",3,"Which club won 1-0 at Old Trafford in May 2015 in front of the season's biggest crowd, 75,454?","West Bromwich Albion",["Swansea City","Leicester City","Sunderland"],"Tony Pulis was West Brom's manager.",S1415),
("managers",3,"Which Swansea manager was the first Manager of the Month of 2014-15, in August?","Garry Monk",["Michael Laudrup","Brendan Rodgers","Francesco Guidolin"],"Diego Costa was Player of the Month.",S1415),
("managers",3,"Who was Premier League Manager of the Month for April 2015?","Nigel Pearson",["José Mourinho","Ronald Koeman","Tony Pulis"],"Leicester won four games in a row that month to climb off the bottom.",S1415),
("players",3,"Which Aston Villa striker was Premier League Player of the Month for April 2015?","Christian Benteke",["Gabriel Agbonlahor","Darren Bent","Andreas Weimann"],"Nigel Pearson won the manager award.",S1415),
("players",3,"Which Southampton striker was Premier League Player of the Month for September 2014?","Graziano Pellè",["Shane Long","Jay Rodriguez","Rickie Lambert"],"Ronald Koeman was Manager of the Month.",S1415),
]

# ---------- 2003-04 season ----------
S0304 = W+"2003%E2%80%9304_FA_Premier_League"
Q3 += [
("goals",1,"Who was the Premier League's top scorer in 2003-04, with 30 goals?","Thierry Henry",["Alan Shearer","Ruud van Nistelrooy","Michael Owen"],"Alan Shearer was second with 22.",S0304),
("players",1,"Who won both the PFA Players' Player and FWA Footballer of the Year awards in 2004?","Thierry Henry",["Frank Lampard","Patrick Vieira","Alan Shearer"],"Arsenal went the whole league season unbeaten.",S0304),
("managers",1,"Who managed Arsenal's unbeaten 2003-04 side?","Arsène Wenger",["Sir Alex Ferguson","Claudio Ranieri","Gérard Houllier"],"Wenger was named Manager of the Year.",S0304),
("titles",2,"By how many points did Arsenal win the 2003-04 title?","11",["5","8","15"],"Chelsea finished second on 79 points.",S0304),
("titles",2,"Where did Liverpool finish in 2003-04?","4th",["3rd","5th","6th"],"They took the last Champions League place on 60 points.",S0304),
("clubs",2,"Which club moved from Maine Road to a new stadium for the 2003-04 season?","Manchester City",["Southampton","Arsenal","Leicester City"],"They had played at Maine Road for 80 years.",S0304),
("clubs",2,"Which club conceded the most goals in 2003-04, with 79, and were relegated?","Leeds United",["Wolverhampton Wanderers","Leicester City","Portsmouth"],"They had reached the Champions League semi-finals three seasons earlier.",S0304),
("clubs",3,"Which of these clubs was promoted to the Premier League for 2003-04?","Portsmouth",["Sunderland","West Ham United","West Bromwich Albion"],"Portsmouth went up with Leicester and Wolves.",S0304),
("clubs",2,"Who became Chelsea's owner and spent about £100 million on new players in 2003?","Roman Abramovich",["Mohamed Al-Fayed","Malcolm Glazer","Sheikh Mansour"],"Chelsea finished second that season.",S0304),
("players",3,"Which Manchester United defender missed the final four months of 2003-04 after refusing a drugs test?","Rio Ferdinand",["Wes Brown","Gary Neville","Mikaël Silvestre"],"United finished third.",S0304),
("goals",3,"Which Birmingham striker scored 17 Premier League goals in 2003-04?","Mikael Forssell",["Emile Heskey","Dwight Yorke","Clinton Morrison"],"He was Player of the Month for March 2004.",S0304),
("moments",3,"Which club won 5-0 away at Wolves in September 2003, the biggest away win of 2003-04?","Chelsea",["Arsenal","Manchester United","Aston Villa"],"Aston Villa also won 5-0 at Leicester that season.",S0304),
("moments",3,"Manchester City beat which club 6-2 in October 2003, the highest-scoring game of 2003-04?","Bolton Wanderers",["Leeds United","Wolverhampton Wanderers","Everton"],"City still had a 14-game winless run that season.",S0304),
("managers",2,"Who replaced Glenn Hoddle at Tottenham in September 2003?","David Pleat",["Martin Jol","Jacques Santini","Harry Redknapp"],"Hoddle was sacked on 22 September 2003.",S0304),
("managers",2,"Who did Aston Villa appoint in May 2003 after Graham Taylor resigned?","David O'Leary",["Martin O'Neill","Gérard Houllier","Alex McLeish"],"O'Leary had managed Leeds.",S0304),
("players",3,"Which Bolton playmaker was Premier League Player of the Month for November 2003?","Jay-Jay Okocha",["Youri Djorkaeff","Iván Campo","Kevin Davies"],"Sam Allardyce was Manager of the Month.",S0304),
("players",3,"Which two Arsenal players shared Player of the Month for February 2004?","Dennis Bergkamp and Edu",["Thierry Henry and Robert Pires","Patrick Vieira and Sol Campbell","Freddie Ljungberg and Ashley Cole"],"Wenger was Manager of the Month too.",S0304),
("players",3,"Which Portsmouth striker was the first Player of the Month of 2003-04?","Teddy Sheringham",["Yakubu","Svetoslav Todorov","Jason Roberts"],"He won it for August 2003.",S0304),
("managers",3,"Which Portsmouth manager was Manager of the Month for April 2004?","Harry Redknapp",["Velimir Zajec","Alain Perrin","Tony Pulis"],"Portsmouth finished 13th in their first Premier League season.",S0304),
("players",3,"Which two goalkeepers kept the most clean sheets in 2003-04, with 15 each?","Jens Lehmann and Edwin van der Sar",["Petr Čech and Tim Howard","Shay Given and Carlo Cudicini","David James and Brad Friedel"],"Van der Sar was at Fulham.",S0304),
("records",3,"Which club had the longest losing run of 2003-04, six games?","Leeds United",["Wolverhampton Wanderers","Leicester City","Manchester City"],"Leeds were relegated after 14 years in the top flight.",S0304),
]

# ---------- 2004-05 season ----------
S0405 = W+"2004%E2%80%9305_FA_Premier_League"
Q3 += [
("managers",1,"Who managed Chelsea to the 2004-05 title in his first season?","José Mourinho",["Claudio Ranieri","Guus Hiddink","Avram Grant"],"Chelsea also won the League Cup.",S0405),
("goals",1,"Who won the 2004-05 Golden Boot with 25 goals?","Thierry Henry",["Andy Johnson","Frank Lampard","Robert Pires"],"It was his third Golden Boot.",S0405),
("players",1,"Who was the Premier League Player of the Season for 2004-05?","Frank Lampard",["John Terry","Thierry Henry","Steven Gerrard"],"Mourinho was Manager of the Season.",S0405),
("moments",1,"Which club ended Arsenal's 49-game unbeaten run in October 2004?","Manchester United",["Chelsea","Liverpool","Bolton Wanderers"],"United won 2-0 at Old Trafford.",S0405),
("records",2,"How many league games did Chelsea win in 2004-05, a record at the time?","29",["26","27","30"],"They got 95 points.",S0405),
("players",2,"Which goalkeeper won the Golden Glove in his debut Chelsea season, 2004-05?","Petr Čech",["Carlo Cudicini","Jens Lehmann","Edwin van der Sar"],"Chelsea conceded only 15 league goals.",S0405),
("goals",2,"Which club scored the most Premier League goals in 2004-05, with 87?","Arsenal",["Chelsea","Manchester United","Liverpool"],"Arsenal finished second on 83 points.",S0405),
("managers",2,"Who did Liverpool appoint as manager in June 2004?","Rafael Benítez",["Gérard Houllier","Roy Hodgson","Kenny Dalglish"],"He replaced Gérard Houllier.",S0405),
("managers",2,"Who did Chelsea sack in 2004 before appointing José Mourinho?","Claudio Ranieri",["Gianluca Vialli","Ruud Gullit","Glenn Hoddle"],"Mourinho was appointed on 2 June 2004.",S0405),
("clubs",2,"Which club were bottom at Christmas 2004 but survived by beating Portsmouth on the final day?","West Bromwich Albion",["Norwich City","Crystal Palace","Southampton"],"They were the first club to stay up after being bottom at Christmas.",S0405),
("clubs",2,"Which club lost 6-0 at Fulham on the final day of 2004-05 and went down?","Norwich City",["Southampton","Crystal Palace","West Bromwich Albion"],"Southampton and Crystal Palace were relegated too.",S0405),
("clubs",3,"Which club finished 6th in 2004-05 and qualified for the UEFA Cup?","Bolton Wanderers",["Middlesbrough","Tottenham Hotspur","Manchester City"],"Middlesbrough were 7th.",S0405),
("managers",3,"Who replaced Steve Wigley as Southampton manager in December 2004?","Harry Redknapp",["Paul Sturrock","Gordon Strachan","George Burley"],"Redknapp had quit Portsmouth the month before.",S0405),
("managers",3,"Who succeeded Velimir Zajec as Portsmouth manager in April 2005?","Alain Perrin",["Harry Redknapp","Tony Adams","Paul Hart"],"Zajec had followed Harry Redknapp.",S0405),
("managers",3,"Who did Tottenham appoint in June 2004, before he resigned in November?","Jacques Santini",["Martin Jol","David Pleat","Juande Ramos"],"Martin Jol replaced him.",S0405),
("players",3,"Which Chelsea winger was Player of the Month for November 2004?","Arjen Robben",["Damien Duff","Joe Cole","Shaun Wright-Phillips"],"Mourinho was Manager of the Month.",S0405),
("players",3,"Which Arsenal forward was the first Player of the Month of 2004-05, in August?","José Antonio Reyes",["Thierry Henry","Robin van Persie","Dennis Bergkamp"],"Wenger was Manager of the Month.",S0405),
("records",3,"Chelsea set a record in 2004-05 for consecutive away wins. How many?","9",["6","7","11"],"Their unbeaten run of 29 was the season's longest.",S0405),
("records",3,"Which club had the longest winless run of 2004-05, 15 games, and still stayed up?","West Bromwich Albion",["Norwich City","Crystal Palace","Blackburn Rovers"],"They survived on the final day.",S0405),
("clubs",3,"Which club were the least sporting side of 2004-05 in the Fair Play table?","Blackburn Rovers",["Bolton Wanderers","Arsenal","Portsmouth"],"Arsenal won the Fair Play Award for the second year in a row.",S0405),
]

# ---------- 2011-12 season ----------
S1112 = W+"2011%E2%80%9312_Premier_League"
Q3 += [
("titles",2,"How many points did both Manchester clubs finish on in 2011-12?","89",["86","91","93"],"City won the title on goal difference.",S1112),
("titles",2,"Where did Chelsea finish in 2011-12?","6th",["4th","5th","3rd"],"They finished on 64 points.",S1112),
("titles",2,"Which club finished 5th in 2011-12 under Alan Pardew?","Newcastle United",["Everton","Liverpool","Tottenham Hotspur"],"Pardew was Manager of the Season.",S1112),
("clubs",2,"Which club were relegated first in 2011-12, after a 2-0 loss to Manchester City?","Wolverhampton Wanderers",["Blackburn Rovers","Bolton Wanderers","Wigan Athletic"],"They finished bottom on 25 points.",S1112),
("players",2,"Who won the PFA Players' Player and FWA Footballer of the Year awards in 2012?","Robin van Persie",["Wayne Rooney","Vincent Kompany","David Silva"],"He also won the PFA Fans' award.",S1112),
("goals",2,"Which Manchester United striker scored five in a 5-0 win over Wigan on Boxing Day 2011?","Dimitar Berbatov",["Wayne Rooney","Javier Hernández","Danny Welbeck"],"United had the season's longest winning run, eight games.",S1112),
("goals",3,"Which Fulham player scored 17 Premier League goals in 2011-12?","Clint Dempsey",["Bobby Zamora","Moussa Dembélé","Andy Johnson"],"Adebayor and Yakubu also scored 17.",S1112),
("goals",3,"Which Norwich striker scored 15 Premier League goals in 2011-12?","Grant Holt",["Steve Morison","Anthony Pilkington","Simeon Jackson"],"Norwich finished 12th after promotion.",S1112),
("players",3,"Which goalkeeper kept the most clean sheets in 2011-12, with 17?","Joe Hart",["Tim Krul","Brad Friedel","Michel Vorm"],"Tim Krul had 15.",S1112),
("records",2,"How long was Luis Suárez banned in 2011-12 for racially abusing Patrice Evra?","Eight matches",["Four matches","Six matches","Ten matches"],"Suárez played for Liverpool.",S1112),
("clubs",3,"Swansea won promotion to the 2011-12 Premier League by beating which club in the play-off final?","Reading",["Cardiff City","Nottingham Forest","Leeds United"],"Swansea won 4-2.",S1112),
("managers",2,"Who replaced Neil Warnock as QPR manager in January 2012?","Mark Hughes",["Harry Redknapp","Mick McCarthy","Steve McClaren"],"QPR stayed up on the final day.",S1112),
("managers",2,"Who did Chelsea appoint in June 2011 after sacking Carlo Ancelotti?","André Villas-Boas",["Roberto Di Matteo","Guus Hiddink","Rafael Benítez"],"Villas-Boas was sacked in March 2012.",S1112),
("managers",3,"Who replaced Mick McCarthy as Wolves manager in February 2012?","Terry Connor",["Ståle Solbakken","Dean Saunders","Kenny Jackett"],"Wolves finished bottom.",S1112),
("managers",3,"Who replaced Mark Hughes as Fulham manager in June 2011?","Martin Jol",["Roy Hodgson","René Meulensteen","Lawrie Sanchez"],"Hughes later joined QPR.",S1112),
("players",3,"Which Tottenham winger was Premier League Player of the Month for January 2012?","Gareth Bale",["Aaron Lennon","Luka Modrić","Rafael van der Vaart"],"Brendan Rodgers was Manager of the Month.",S1112),
("players",3,"Which Everton striker was Premier League Player of the Month for April 2012?","Nikica Jelavić",["Tim Cahill","Louis Saha","Victor Anichebe"],"Roberto Martínez was Manager of the Month.",S1112),
("players",3,"Which West Brom striker was Premier League Player of the Month for February 2012?","Peter Odemwingie",["Shane Long","Marc-Antoine Fortuné","Simon Cox"],"Arsène Wenger was Manager of the Month.",S1112),
("records",3,"Which club had the longest losing run of 2011-12, eight games, and still stayed up?","Wigan Athletic",["Bolton Wanderers","Queens Park Rangers","Aston Villa"],"Wigan's win in May 2012 relegated Blackburn.",S1112),
("records",3,"Which Manchester City striker got two red cards in 2011-12, joint most in the league?","Mario Balotelli",["Carlos Tevez","Edin Džeko","Sergio Agüero"],"Joey Barton, Djibril Cissé and David Wheater also had two.",S1112),
]

# ---------- 2015-16 season ----------
S1516 = W+"2015%E2%80%9316_Premier_League"
Q3 += [
("goals",1,"Who won the 2015-16 Golden Boot with 25 goals?","Harry Kane",["Jamie Vardy","Sergio Agüero","Romelu Lukaku"],"Agüero and Vardy scored 24 each.",S1516),
("managers",1,"Which club sacked José Mourinho in December 2015 while 16th in the table?","Chelsea",["Manchester United","Tottenham Hotspur","Real Madrid"],"Guus Hiddink took over.",S1516),
("managers",1,"Who became Liverpool manager in October 2015?","Jürgen Klopp",["Brendan Rodgers","Rafael Benítez","Arne Slot"],"He replaced Brendan Rodgers.",S1516),
("players",2,"Who was both Player of the Season and FWA Footballer of the Year for 2015-16?","Jamie Vardy",["Riyad Mahrez","N'Golo Kanté","Harry Kane"],"Mahrez won the PFA Players' award.",S1516),
("titles",2,"How many points did Leicester finish with in 2015-16?","81",["78","85","89"],"They won 23, drew 12 and lost 3.",S1516),
("titles",2,"Where did Tottenham finish in 2015-16?","3rd",["2nd","4th","5th"],"Arsenal pipped them to second by a point.",S1516),
("titles",3,"Where did Manchester United finish in 2015-16, level on points with fourth-placed City?","5th",["4th","6th","7th"],"Both clubs had 66 points.",S1516),
("goals",2,"Who scored five for Manchester City in a 6-1 win over Newcastle in October 2015?","Sergio Agüero",["Raheem Sterling","Kevin De Bruyne","Wilfried Bony"],"It was the biggest home win of the season.",S1516),
("clubs",2,"How many points did bottom club Aston Villa get in 2015-16?","17",["11","21","25"],"They won only three games.",S1516),
("players",2,"Which Arsenal goalkeeper kept the most clean sheets in 2015-16, with 16?","Petr Čech",["David Ospina","Wojciech Szczęsny","Emiliano Martínez"],"De Gea, Hart and Schmeichel had 15.",S1516),
("goals",3,"Which Bournemouth striker scored a hat-trick in a 4-3 win at West Ham in August 2015?","Callum Wilson",["Joshua King","Glenn Murray","Benik Afobe"],"It was Bournemouth's first top-flight season.",S1516),
("goals",3,"Which Watford striker was Player of the Month for December 2015?","Odion Ighalo",["Troy Deeney","Étienne Capoue","Almen Abdi"],"He scored 13 league goals that season.",S1516),
("goals",3,"Which Sunderland striker scored 15 Premier League goals in 2015-16?","Jermain Defoe",["Fabio Borini","Steven Fletcher","Danny Graham"],"Sunderland stayed up.",S1516),
("records",3,"Which Newcastle midfielder got the most yellow cards in 2015-16, with 11?","Jack Colback",["Moussa Sissoko","Cheick Tioté","Vurnon Anita"],"Victor Wanyama had the most red cards, three.",S1516),
("records",3,"Which club had the longest winning run of 2015-16, six games?","Tottenham Hotspur",["Leicester City","Arsenal","Manchester City"],"Chelsea had the longest unbeaten run, 15.",S1516),
("records",3,"How many games without a win did Aston Villa go in 2015-16, the season's longest run?","19",["12","15","23"],"They also lost 11 in a row.",S1516),
("managers",3,"Which Everton manager was sacked in May 2016?","Roberto Martínez",["David Moyes","Ronald Koeman","Marco Silva"],"David Unsworth and Joe Royle were caretakers.",S1516),
]

# ---------- 2016-17 season ----------
S1617 = W+"2016%E2%80%9317_Premier_League"
Q3 += [
("goals",1,"Who won the 2016-17 Golden Boot with 29 goals?","Harry Kane",["Romelu Lukaku","Alexis Sánchez","Diego Costa"],"Lukaku was second with 25.",S1617),
("managers",1,"Who did Manchester United appoint as manager in May 2016?","José Mourinho",["Louis van Gaal","Ryan Giggs","Antonio Conte"],"He replaced Louis van Gaal.",S1617),
("managers",1,"Which manager joined Manchester City on 1 July 2016?","Pep Guardiola",["Manuel Pellegrini","Antonio Conte","Mauricio Pochettino"],"Conte joined Chelsea the same day.",S1617),
("players",1,"Which Chelsea midfielder won the PFA and FWA awards for 2016-17?","N'Golo Kanté",["Eden Hazard","Cesc Fàbregas","Nemanja Matić"],"He had won the title with Leicester the year before.",S1617),
("titles",2,"Where did Arsenal finish in 2016-17?","5th",["4th","3rd","6th"],"It was one point behind fourth-placed Liverpool.",S1617),
("titles",2,"How many points did runners-up Tottenham get in 2016-17?","86",["80","84","89"],"They had the best goal difference, +60.",S1617),
("clubs",2,"Which club finished bottom of the 2016-17 Premier League?","Sunderland",["Middlesbrough","Hull City","Swansea City"],"They finished on 24 points.",S1617),
("clubs",2,"Which was the only promoted club to stay up in 2016-17?","Burnley",["Middlesbrough","Hull City","Bournemouth"],"Hull and Middlesbrough went straight back down.",S1617),
("goals",2,"Which Everton striker scored 25 Premier League goals in 2016-17?","Romelu Lukaku",["Kevin Mirallas","Ross Barkley","Dominic Calvert-Lewin"],"He was second to Harry Kane.",S1617),
("goals",2,"Which Manchester United striker scored 17 league goals in 2016-17?","Zlatan Ibrahimović",["Marcus Rashford","Anthony Martial","Wayne Rooney"],"United finished sixth.",S1617),
("players",2,"Which Chelsea goalkeeper kept the most clean sheets in 2016-17, with 16?","Thibaut Courtois",["Asmir Begović","Petr Čech","Willy Caballero"],"Hugo Lloris had 15.",S1617),
("goals",3,"Alexis Sánchez scored a hat-trick as Arsenal won 5-1 at which club in December 2016?","West Ham United",["Hull City","Swansea City","Burnley"],"Sánchez scored 24 league goals that season.",S1617),
("goals",3,"Jamie Vardy scored a hat-trick in December 2016 as Leicester beat which club 4-2?","Manchester City",["Liverpool","Chelsea","Arsenal"],"Leicester finished 12th as defending champions.",S1617),
("goals",3,"Which Bournemouth striker scored 16 league goals in 2016-17?","Joshua King",["Callum Wilson","Benik Afobe","Jermain Defoe"],"Bournemouth finished 9th.",S1617),
("goals",3,"Which Swansea striker scored 15 league goals in 2016-17?","Fernando Llorente",["Gylfi Sigurðsson","Bafétimbi Gomis","Wilfried Bony"],"Swansea finished 15th.",S1617),
("records",3,"Which Watford defender got the most yellow cards in 2016-17, with 14?","José Holebas",["Miguel Britos","Étienne Capoue","Troy Deeney"],"Watford got the most yellow cards of any club, 84.",S1617),
("records",3,"Which club had the longest winless run of 2016-17, 16 games?","Middlesbrough",["Sunderland","Hull City","Swansea City"],"They were relegated.",S1617),
("managers",3,"Which Hull manager was the first Manager of the Month of 2016-17?","Mike Phelan",["Steve Bruce","Marco Silva","Leonid Slutsky"],"Raheem Sterling was Player of the Month.",S1617),
("managers",3,"Which Bournemouth manager was Manager of the Month for March 2017?","Eddie Howe",["Sean Dyche","Tony Pulis","Mark Hughes"],"Romelu Lukaku was Player of the Month.",S1617),
("managers",3,"Which Middlesbrough manager left by mutual consent in March 2017?","Aitor Karanka",["Steve Agnew","Garry Monk","Tony Pulis"],"Steve Agnew became caretaker.",S1617),
]

# ---------- 2017-18 season ----------
S1718 = W+"2017%E2%80%9318_Premier_League"
Q3 += [
("players",1,"Who was the Premier League Player of the Season for 2017-18?","Mohamed Salah",["Kevin De Bruyne","Harry Kane","David Silva"],"He also won the PFA and FWA awards.",S1718),
("managers",1,"Which Arsenal manager announced in April 2018 that he would leave the club?","Arsène Wenger",["Unai Emery","Mikel Arteta","George Graham"],"His last home game was a 5-0 win over Burnley.",S1718),
("titles",1,"How many points did Manchester City finish with in 2017-18?","100",["95","98","102"],"They won 32 and lost only 2.",S1718),
("titles",2,"Where did defending champions Chelsea finish in 2017-18?","5th",["4th","3rd","6th"],"Antonio Conte was dismissed afterwards.",S1718),
("titles",2,"Where did Arsenal finish in 2017-18, Wenger's last season?","6th",["4th","5th","7th"],"They had 63 points.",S1718),
("clubs",2,"Which three clubs were relegated in 2017-18?","Swansea, Stoke and West Brom",["Swansea, Stoke and Huddersfield","Stoke, West Brom and Brighton","Swansea, West Brom and Newcastle"],"All three promoted clubs survived.",S1718),
("clubs",2,"Which of these clubs was promoted to the Premier League for 2017-18?","Huddersfield Town",["Fulham","Wolverhampton Wanderers","Cardiff City"],"Newcastle and Brighton came up too.",S1718),
("moments",2,"Manchester City beat which club 5-0 in September 2017?","Liverpool",["Arsenal","Chelsea","Tottenham Hotspur"],"It was one of the season's biggest home wins.",S1718),
("moments",3,"Manchester City beat which club 7-2 in October 2017?","Stoke City",["Watford","Swansea City","Crystal Palace"],"It was one of the two highest-scoring games of 2017-18.",S1718),
("goals",3,"Which Chelsea striker scored a hat-trick in a 4-0 win at Stoke in September 2017?","Álvaro Morata",["Michy Batshuayi","Diego Costa","Olivier Giroud"],"Morata had joined from Real Madrid.",S1718),
("goals",3,"Wayne Rooney scored a hat-trick for Everton in November 2017 against which club?","West Ham United",["Stoke City","Watford","Crystal Palace"],"Everton won 4-0.",S1718),
("goals",3,"Aaron Ramsey scored a hat-trick in a 5-1 win over which club in February 2018?","Everton",["Burnley","Stoke City","Watford"],"Ramsey played for Arsenal.",S1718),
("records",3,"Which Southampton midfielder got the most yellow cards in 2017-18, with 11?","Oriol Romeu",["Pierre-Emile Højbjerg","Mario Lemina","Steven Davis"],"Ndidi and Shelvey had the most reds, two each.",S1718),
("managers",3,"Which Huddersfield manager was the first Manager of the Month of 2017-18?","David Wagner",["Jan Siewert","Chris Hughton","Rafael Benítez"],"Huddersfield had just been promoted.",S1718),
("managers",3,"Which West Brom caretaker was Manager of the Month for April 2018?","Darren Moore",["Alan Pardew","Tony Pulis","Gary Megson"],"He took over when Pardew left.",S1718),
("players",3,"Which Crystal Palace winger was Player of the Month for April 2018?","Wilfried Zaha",["Andros Townsend","Yannick Bolasie","Jason Puncheon"],"Palace stayed up.",S1718),
("managers",3,"Who replaced Paul Clement as Swansea manager in December 2017?","Carlos Carvalhal",["Graham Potter","Bob Bradley","Steve Cooper"],"Swansea went down on the final day.",S1718),
("managers",3,"Who did Crystal Palace appoint in June 2017, only to replace him in September?","Frank de Boer",["Sam Allardyce","Alan Pardew","Patrick Vieira"],"Roy Hodgson took over.",S1718),
]

# ---------- 2018-19 season ----------
S1819 = W+"2018%E2%80%9319_Premier_League"
Q3 += [
("titles",1,"Which club won the 2018-19 Premier League with 98 points?","Manchester City",["Liverpool","Chelsea","Tottenham Hotspur"],"Liverpool were one point behind.",S1819),
("players",1,"Which Liverpool defender was the Premier League Player of the Season for 2018-19?","Virgil van Dijk",["Andy Robertson","Trent Alexander-Arnold","Joe Gomez"],"He also won the PFA Players' Player award.",S1819),
("managers",1,"Who replaced José Mourinho as Manchester United manager in December 2018?","Ole Gunnar Solskjær",["Ralf Rangnick","Michael Carrick","Erik ten Hag"],"He was later made permanent.",S1819),
("titles",2,"Liverpool's only league defeat of 2018-19 came against which club?","Manchester City",["Chelsea","Tottenham Hotspur","Manchester United"],"City won 2-1 on 3 January 2019.",S1819),
("titles",2,"Where did Tottenham finish in 2018-19?","4th",["3rd","5th","6th"],"Chelsea were third.",S1819),
("clubs",2,"Which club finished bottom of 2018-19 with only 16 points?","Huddersfield Town",["Fulham","Cardiff City","Burnley"],"They won just three games.",S1819),
("clubs",2,"Which club's owner, Vichai Srivaddhanaprabha, died in a helicopter crash in October 2018?","Leicester City",["Cardiff City","Wolverhampton Wanderers","Fulham"],"It happened after Leicester's draw with West Ham.",S1819),
("goals",2,"Which Liverpool forward scored a hat-trick in a 5-1 win over Arsenal in December 2018?","Roberto Firmino",["Mohamed Salah","Sadio Mané","Divock Origi"],"Liverpool lost only one league game all season.",S1819),
("goals",3,"Which Watford forward scored a hat-trick in a 5-1 win at Cardiff in February 2019?","Gerard Deulofeu",["Troy Deeney","Roberto Pereyra","Andre Gray"],"Watford finished 11th.",S1819),
("goals",3,"Lucas Moura scored a hat-trick in April 2019 against which club?","Huddersfield Town",["Fulham","Cardiff City","Brighton & Hove Albion"],"Tottenham won 4-0.",S1819),
("goals",3,"Which Newcastle striker scored a hat-trick against Southampton in April 2019?","Ayoze Pérez",["Salomón Rondón","Joselu","Miguel Almirón"],"Newcastle won 3-1.",S1819),
("records",3,"Tottenham played their first home games of 2018-19 at Wembley. When did they first play at their new stadium?","April 2019",["August 2018","December 2018","May 2019"],"Their first game there was on 3 April 2019.",S1819),
("managers",3,"Which Watford manager was the first Manager of the Month of 2018-19?","Javi Gracia",["Marco Silva","Quique Sánchez Flores","Nigel Pearson"],"Lucas Moura was Player of the Month.",S1819),
("managers",3,"Who replaced David Wagner as Huddersfield manager in January 2019?","Jan Siewert",["Danny Cowley","Carlos Corberán","Mark Hudson"],"Huddersfield went down in March.",S1819),
("players",3,"Who kept 20 clean sheets for Manchester City in 2018-19?","Ederson",["Claudio Bravo","Joe Hart","Zack Steffen"],"Alisson had one more, 21.",S1819),
("clubs",3,"What was Wolves' 7th place in 2018-19 their highest finish since?","1980",["1960","1972","1990"],"They had just been promoted.",S1819),
]

# ---------- 2019-20 season ----------
S1920 = W+"2019%E2%80%9320_Premier_League"
Q3 += [
("managers",1,"Who managed Liverpool to the 2019-20 Premier League title?","Jürgen Klopp",["Brendan Rodgers","Arne Slot","Rafael Benítez"],"He was Manager of the Season.",S1920),
("goals",1,"Who won the 2019-20 Golden Boot with 23 goals?","Jamie Vardy",["Mohamed Salah","Pierre-Emerick Aubameyang","Danny Ings"],"Aubameyang and Ings had 22 each.",S1920),
("players",1,"Who was the Premier League Player of the Season for 2019-20?","Kevin De Bruyne",["Jordan Henderson","Virgil van Dijk","Sadio Mané"],"He also won the PFA Players' Player award.",S1920),
("managers",2,"Who replaced Manuel Pellegrini as West Ham manager in December 2019?","David Moyes",["Slaven Bilić","Sam Allardyce","Graham Potter"],"It was Moyes's second spell at the club.",S1920),
("clubs",2,"Which club finished bottom of 2019-20 with 21 points?","Norwich City",["Watford","Bournemouth","Aston Villa"],"They lost 10 games in a row.",S1920),
("clubs",2,"Which newly promoted club finished 9th in 2019-20?","Sheffield United",["Aston Villa","Norwich City","Wolverhampton Wanderers"],"They had 54 points.",S1920),
("clubs",2,"Which club stayed up on the final day of 2019-20 with a 1-1 draw at West Ham?","Aston Villa",["Watford","Bournemouth","Brighton & Hove Albion"],"Villa finished 17th.",S1920),
("titles",2,"Where did Manchester United finish in 2019-20?","3rd",["2nd","4th","5th"],"They were level with Chelsea on 66 points.",S1920),
("goals",2,"How many league goals did runners-up Manchester City score in 2019-20?","102",["85","94","106"],"Champions Liverpool scored 85.",S1920),
("goals",2,"Raheem Sterling scored a hat-trick on the opening weekend of 2019-20 against which club?","West Ham United",["Norwich City","Watford","Brighton & Hove Albion"],"City won 5-0 away.",S1920),
("records",3,"How many consecutive league wins did Liverpool equal the record with in 2019-20?","18",["14","16","20"],"Watford ended the run in February 2020.",S1920),
("records",3,"Which club had the longest winless run of 2019-20, 11 games?","Watford",["Norwich City","Bournemouth","Aston Villa"],"They were relegated on the final day.",S1920),
("records",3,"Which Crystal Palace midfielder got the most yellow cards in 2019-20, with 12?","Luka Milivojević",["James McArthur","Cheikhou Kouyaté","Max Meyer"],"Three players had two red cards each.",S1920),
("players",3,"Which Norwich striker was the first Player of the Month of 2019-20?","Teemu Pukki",["Todd Cantwell","Josip Drmić","Emi Buendía"],"Norwich had just been promoted.",S1920),
("players",3,"Who won the PFA Fans' Player of the Year for 2019-20?","Sadio Mané",["Mohamed Salah","Kevin De Bruyne","Jamie Vardy"],"He was Player of the Month for November 2019.",S1920),
("players",3,"Which Burnley goalkeeper kept 15 clean sheets in 2019-20, second only to Ederson?","Nick Pope",["Tom Heaton","Joe Hart","Bailey Peacock-Farrell"],"He was in the PFA Team of the Year.",S1920),
("managers",3,"Who did Watford appoint on the same day they sacked Javi Gracia in September 2019?","Quique Sánchez Flores",["Nigel Pearson","Hayden Mullins","Vladimir Ivić"],"He was replaced in December.",S1920),
("clubs",3,"The three clubs relegated in 2019-20 had all been promoted for which earlier season?","2015-16",["2014-15","2016-17","2017-18"],"They were Bournemouth, Watford and Norwich.",S1920),
]

# ---------- 2021-22 season ----------
S2122 = W+"2021%E2%80%9322_Premier_League"
Q3 += [
("titles",1,"Which club won the 2021-22 Premier League?","Manchester City",["Liverpool","Chelsea","Arsenal"],"They won it on the final day.",S2122),
("players",1,"Who was the Premier League Player of the Season for 2021-22?","Kevin De Bruyne",["Mohamed Salah","Son Heung-min","Phil Foden"],"Salah won the PFA and FWA awards.",S2122),
("clubs",1,"Which three clubs were relegated in 2021-22?","Burnley, Watford and Norwich",["Leeds, Watford and Norwich","Burnley, Everton and Norwich","Burnley, Watford and Brentford"],"Leeds stayed up on the final day.",S2122),
("managers",2,"Who replaced Dean Smith as Aston Villa manager in November 2021?","Steven Gerrard",["Unai Emery","Frank Lampard","Steve Bruce"],"Smith went to Norwich.",S2122),
("managers",2,"Who did Everton appoint in June 2021 after Carlo Ancelotti left for Real Madrid?","Rafael Benítez",["Frank Lampard","Sean Dyche","Marco Silva"],"He was sacked in January 2022.",S2122),
("managers",2,"Who did Crystal Palace appoint as manager in July 2021?","Patrick Vieira",["Roy Hodgson","Oliver Glasner","Frank de Boer"],"Palace finished 12th.",S2122),
("titles",2,"Who took fourth place from Arsenal on the final day of 2021-22?","Tottenham Hotspur",["Manchester United","West Ham United","Chelsea"],"They beat Norwich 5-0.",S2122),
("goals",2,"Bruno Fernandes scored a hat-trick on the opening weekend of 2021-22 against which club?","Leeds United",["Wolverhampton Wanderers","Southampton","Newcastle United"],"United won 5-1.",S2122),
("goals",2,"Mohamed Salah scored a hat-trick as Liverpool won 5-0 at which ground in October 2021?","Old Trafford",["Goodison Park","Elland Road","Emirates Stadium"],"He was Player of the Month for October.",S2122),
("goals",2,"How many league goals did Cristiano Ronaldo score in 2021-22, third in the charts?","18",["12","15","23"],"Salah and Son had 23 each.",S2122),
("players",2,"Which two goalkeepers kept 20 clean sheets each in 2021-22?","Alisson and Ederson",["Lloris and Mendy","De Gea and Ramsdale","Pickford and Sánchez"],"They shared the Golden Glove.",S2122),
("moments",2,"Chelsea beat which club 7-0 in October 2021?","Norwich City",["Watford","Leeds United","Southampton"],"It was a joint-biggest home win of the season.",S2122),
("clubs",2,"Which club finished 9th in 2021-22, their best top-flight season at the time?","Brighton & Hove Albion",["Brentford","Crystal Palace","Aston Villa"],"They beat Manchester United 4-0.",S2122),
("players",3,"Who was Premier League Young Player of the Season for 2021-22?","Phil Foden",["Bukayo Saka","Mason Mount","Trent Alexander-Arnold"],"De Bruyne was Player of the Season.",S2122),
("records",3,"When was the Premier League's first winter break in 2021-22?","Late January to early February 2022",["Christmas 2021","March 2022","Mid-November 2021"],"There were no games from 23 January to 7 February.",S2122),
("records",3,"Which Arsenal player was stripped of the captaincy in December 2021?","Pierre-Emerick Aubameyang",["Granit Xhaka","Alexandre Lacazette","Martin Ødegaard"],"It followed a disciplinary breach.",S2122),
("clubs",3,"Which club had the longest winless run of 2021-22, 14 games, before finishing 11th?","Newcastle United",["Everton","Leeds United","Burnley"],"They won 12 of their final 18.",S2122),
("managers",3,"Which Tottenham manager was the first Manager of the Month of 2021-22?","Nuno Espírito Santo",["Antonio Conte","Ryan Mason","José Mourinho"],"He was sacked in November.",S2122),
("records",3,"Who did Norwich appoint in November 2021 after sacking Daniel Farke?","Dean Smith",["Chris Wilder","David Wagner","Alex Neil"],"Norwich still finished bottom.",S2122),
]

# ---------- 2022-23 season ----------
S2223 = W+"2022%E2%80%9323_Premier_League"
Q3 += [
("players",1,"Who was the Premier League Player of the Season for 2022-23?","Erling Haaland",["Kevin De Bruyne","Bukayo Saka","Martin Ødegaard"],"He scored a record 36 league goals.",S2223),
("clubs",1,"Which three clubs were relegated in 2022-23?","Leicester, Leeds and Southampton",["Leicester, Leeds and Everton","Leeds, Southampton and Nottingham Forest","Leicester, Southampton and Bournemouth"],"Everton stayed up on the final day.",S2223),
("titles",1,"Which club finished runners-up in 2022-23?","Arsenal",["Manchester United","Newcastle United","Liverpool"],"They had 84 points.",S2223),
("records",1,"How many substitutes could clubs make in a game from 2022-23?","Five",["Three","Four","Six"],"It had been three before.",S2223),
("cups",2,"Which trophy did Manchester United win in 2022-23, their first since 2017?","League Cup",["FA Cup","Europa League","Community Shield"],"Erik ten Hag was in his first season.",S2223),
("titles",2,"Where did Liverpool finish in 2022-23?","5th",["4th","6th","3rd"],"They beat Manchester United 7-0.",S2223),
("clubs",2,"Which club finished 7th in 2022-23 under Unai Emery?","Aston Villa",["Tottenham Hotspur","Brentford","Fulham"],"It was their first European place since 2009-10.",S2223),
("managers",2,"Who replaced Frank Lampard as Everton manager in January 2023?","Sean Dyche",["Rafael Benítez","Sam Allardyce","David Moyes"],"Everton stayed up on the final day.",S2223),
("managers",2,"Who replaced Steven Gerrard as Aston Villa manager in 2022?","Unai Emery",["Dean Smith","Gary O'Neil","Steve Cooper"],"Villa finished 7th.",S2223),
("goals",2,"Which Newcastle striker scored 18 league goals in 2022-23?","Callum Wilson",["Alexander Isak","Miguel Almirón","Chris Wood"],"Newcastle finished 4th.",S2223),
("clubs",2,"Which club survived by beating Bournemouth 1-0 on the final day of 2022-23?","Everton",["Leicester City","Leeds United","Nottingham Forest"],"It kept them up for a 70th straight top-flight year.",S2223),
("clubs",2,"Leicester's 2023 relegation made them the second Premier League champions to go down. Who were the first?","Blackburn Rovers",["Leeds United","Aston Villa","Nottingham Forest"],"Leicester had won the league in 2016.",S2223),
("records",2,"Which club had a 17-game unbeaten run in 2022-23, the season's longest?","Newcastle United",["Arsenal","Manchester City","Brighton & Hove Albion"],"City had the longest winning run, 12.",S2223),
("records",3,"Which Fulham midfielder got the most yellow cards in 2022-23, with 14?","João Palhinha",["Harrison Reed","Tom Cairney","Andreas Pereira"],"Wolves got the most red cards, six.",S2223),
("players",3,"Which goalkeeper kept the most clean sheets in 2022-23, with 17?","David de Gea",["Aaron Ramsdale","Nick Pope","Alisson"],"He played for Manchester United.",S2223),
("players",3,"Which Newcastle winger was Player of the Month for October 2022?","Miguel Almirón",["Allan Saint-Maximin","Jacob Murphy","Joelinton"],"Eddie Howe was Manager of the Month.",S2223),
("players",3,"Which Arsenal player won the 2022-23 Game Changer award?","Reiss Nelson",["Bukayo Saka","Leandro Trossard","Gabriel Martinelli"],"Kepa won Save of the Season.",S2223),
("players",3,"Who won PFA Fans' Player of the Year for 2022-23?","Marcus Rashford",["Erling Haaland","Bukayo Saka","Kevin De Bruyne"],"He scored 17 league goals.",S2223),
("managers",3,"Which Arsenal manager was the first Manager of the Month of 2022-23?","Mikel Arteta",["Erik ten Hag","Pep Guardiola","Eddie Howe"],"Haaland was Player of the Month.",S2223),
("managers",3,"How many managers were sacked in 2022-23, a record for the Premier League?","14",["8","11","17"],"It included Thomas Tuchel and Graham Potter.",S2223),
]

# ---------- 2023-24 season ----------
S2324 = W+"2023%E2%80%9324_Premier_League"
Q3 += [
("goals",1,"Who won the 2023-24 Golden Boot with 27 goals?","Erling Haaland",["Cole Palmer","Alexander Isak","Ollie Watkins"],"Palmer was second with 22.",S2324),
("clubs",1,"Which three clubs were relegated in 2023-24?","Luton, Burnley and Sheffield United",["Luton, Burnley and Nottingham Forest","Burnley, Sheffield United and Everton","Luton, Sheffield United and Brentford"],"All three had been promoted the year before.",S2324),
("managers",1,"Which Liverpool manager announced in January 2024 that he would leave at the end of the season?","Jürgen Klopp",["Brendan Rodgers","Rafael Benítez","Arne Slot"],"He announced it on 26 January 2024.",S2324),
("managers",1,"Which West Ham manager announced in May 2024 that he would leave at the end of the season?","David Moyes",["Julen Lopetegui","Graham Potter","Manuel Pellegrini"],"He announced it on 6 May 2024.",S2324),
("titles",2,"Where did Liverpool finish in 2023-24, Klopp's last season?","3rd",["2nd","4th","5th"],"They had 82 points.",S2324),
("clubs",2,"How many goals did Sheffield United concede in 2023-24?","104",["86","92","111"],"It was the most by a top-flight side since 1963-64.",S2324),
("goals",2,"Cole Palmer scored four in a 6-0 win over which club in April 2024?","Everton",["Burnley","Sheffield United","Luton Town"],"It was the biggest home win of the season.",S2324),
("goals",2,"Which Chelsea striker scored a hat-trick in a 4-1 win at Tottenham in November 2023?","Nicolas Jackson",["Raheem Sterling","Christopher Nkunku","Armando Broja"],"Spurs had two players sent off.",S2324),
("goals",2,"Which Crystal Palace striker scored a hat-trick against Aston Villa on the final day of 2023-24?","Jean-Philippe Mateta",["Eberechi Eze","Michael Olise","Odsonne Édouard"],"Palace won 5-0.",S2324),
("managers",2,"Who replaced Steve Cooper as Nottingham Forest manager in December 2023?","Nuno Espírito Santo",["Sean Dyche","Gary O'Neil","Ange Postecoglou"],"Forest stayed up.",S2324),
("managers",2,"Who did Chelsea appoint as manager in May 2023?","Mauricio Pochettino",["Graham Potter","Enzo Maresca","Thomas Tuchel"],"Chelsea finished 6th.",S2324),
("managers",2,"Who did Bournemouth appoint in June 2023 after sacking Gary O'Neil?","Andoni Iraola",["Eddie Howe","Scott Parker","Jason Tindall"],"He was Manager of the Month for March 2024.",S2324),
("records",3,"How many points did Nottingham Forest have in 2023-24, the lowest total for a club that stayed up?","32",["29","34","36"],"It included a four-point deduction.",S2324),
("records",3,"Which club got the most yellow cards in 2023-24, with 105?","Chelsea",["Wolverhampton Wanderers","Sheffield United","Bournemouth"],"Manchester City got the fewest, 52.",S2324),
("records",3,"How many league games did Manchester United lose in 2023-24, a Premier League-era club record?","14",["10","12","16"],"They finished 8th.",S2324),
("players",3,"Which Manchester United defender was Player of the Month for November 2023?","Harry Maguire",["Raphaël Varane","Lisandro Martínez","Diogo Dalot"],"Erik ten Hag was Manager of the Month.",S2324),
("players",3,"Which Fulham striker was Player of the Month for March 2024?","Rodrigo Muniz",["Raúl Jiménez","Aleksandar Mitrović","Carlos Vinícius"],"Iraola was Manager of the Month.",S2324),
("goals",3,"Chris Wood scored a hat-trick in 2023-24 against which of his former clubs?","Newcastle United",["Burnley","Leeds United","Leicester City"],"Forest won 3-1.",S2324),
("players",3,"Which Tottenham player was the first Player of the Month of 2023-24?","James Maddison",["Son Heung-min","Pedro Porro","Dejan Kulusevski"],"Ange Postecoglou was Manager of the Month.",S2324),
]

# ---------- 2024-25 season ----------
S2425 = W+"2024%E2%80%9325_Premier_League"
Q3 += [
("titles",1,"Which club won the 2024-25 Premier League?","Liverpool",["Arsenal","Manchester City","Chelsea"],"They won it with four games to spare.",S2425),
("players",1,"Who was the Premier League Player of the Season for 2024-25?","Mohamed Salah",["Alexander Isak","Cole Palmer","Virgil van Dijk"],"He also won the PFA and FWA awards.",S2425),
("managers",1,"Who did Manchester United appoint as manager in November 2024?","Ruben Amorim",["Ruud van Nistelrooy","Erik ten Hag","Thomas Tuchel"],"He joined after Erik ten Hag was sacked.",S2425),
("clubs",1,"Which three clubs were relegated in 2024-25?","Leicester, Ipswich and Southampton",["Leicester, Ipswich and Wolves","Ipswich, Southampton and Everton","Leicester, Southampton and West Ham"],"All three promoted clubs went straight back down.",S2425),
("cups",1,"Which club won the FA Cup in 2024-25 but lost their Europa League place under multi-club ownership rules?","Crystal Palace",["Nottingham Forest","Newcastle United","Aston Villa"],"Nottingham Forest took the place.",S2425),
("titles",2,"How many points did Liverpool finish with in 2024-25?","84",["89","91","80"],"Arsenal were second on 74.",S2425),
("titles",2,"Where did Manchester City finish in 2024-25, after four titles in a row?","3rd",["2nd","4th","5th"],"They had 71 points.",S2425),
("titles",2,"Where did Tottenham finish in the 2024-25 league, despite reaching the Champions League?","17th",["8th","12th","15th"],"They qualified by winning the Europa League.",S2425),
("clubs",2,"Which club finished 7th in 2024-25 and later took a Europa League place?","Nottingham Forest",["Brighton & Hove Albion","Bournemouth","Brentford"],"Forest had 65 points.",S2425),
("goals",2,"Which Nottingham Forest striker scored 20 league goals in 2024-25?","Chris Wood",["Taiwo Awoniyi","Callum Hudson-Odoi","Morgan Gibbs-White"],"He tied with Bryan Mbeumo.",S2425),
("goals",2,"Which Brentford forward scored 20 league goals in 2024-25?","Bryan Mbeumo",["Yoane Wissa","Ivan Toney","Kevin Schade"],"Yoane Wissa scored 19.",S2425),
("goals",2,"Cole Palmer scored four goals in a 4-2 win over which club in September 2024?","Brighton & Hove Albion",["Wolverhampton Wanderers","Everton","Ipswich Town"],"He was Player of the Month for September.",S2425),
("records",2,"Which club had the most red cards of 2024-25, with six?","Arsenal",["Chelsea","Bournemouth","Wolverhampton Wanderers"],"Leicester had none.",S2425),
("managers",2,"Which Wolves manager was sacked in December 2024 after a home defeat to Ipswich?","Gary O'Neil",["Julen Lopetegui","Bruno Lage","Nuno Espírito Santo"],"Vítor Pereira replaced him.",S2425),
("managers",2,"Who did Everton sack in January 2025 before bringing back David Moyes?","Sean Dyche",["Frank Lampard","Rafael Benítez","Carlo Ancelotti"],"Moyes returned on 11 January 2025.",S2425),
("goals",3,"Which Nottingham Forest player was Player of the Month for October 2024?","Chris Wood",["Morgan Gibbs-White","Anthony Elanga","Murillo"],"Nuno was Manager of the Month.",S2425),
("players",3,"Which Bournemouth player was Player of the Month for January 2025?","Justin Kluivert",["Antoine Semenyo","Dango Ouattara","Evanilson"],"Andoni Iraola was Manager of the Month.",S2425),
("managers",3,"Which Brighton manager was the first Manager of the Month of 2024-25?","Fabian Hürzeler",["Roberto De Zerbi","Graham Potter","Russell Martin"],"Haaland was Player of the Month.",S2425),
("managers",3,"Which manager won Manager of the Month three times in 2024-25?","Nuno Espírito Santo",["Arne Slot","Enzo Maresca","Andoni Iraola"],"He won October, December and March.",S2425),
("players",3,"Which Liverpool midfielder was Player of the Month for April 2025?","Alexis Mac Allister",["Ryan Gravenberch","Dominik Szoboszlai","Curtis Jones"],"Liverpool clinched the title that month.",S2425),
("records",3,"Which club had the longest losing run of 2024-25, eight games?","Leicester City",["Southampton","Ipswich Town","Wolverhampton Wanderers"],"Leicester finished 18th.",S2425),
("goals",3,"Erling Haaland's first hat-trick of 2024-25 came against which promoted club?","Ipswich Town",["Southampton","Leicester City","Luton Town"],"City won 4-1.",S2425),
]

# ---------- 2020-21 season ----------
S2021 = W+"2020%E2%80%9321_Premier_League"
Q3 += [
("titles",1,"Which club won the 2020-21 Premier League?","Manchester City",["Manchester United","Liverpool","Chelsea"],"It was their third title in four seasons.",S2021),
("managers",1,"Who replaced Frank Lampard as Chelsea manager in January 2021?","Thomas Tuchel",["Graham Potter","Antonio Conte","Maurizio Sarri"],"Chelsea finished 4th.",S2021),
("managers",1,"Which Tottenham manager was sacked in April 2021?","José Mourinho",["Mauricio Pochettino","Nuno Espírito Santo","Antonio Conte"],"Ryan Mason took over as interim.",S2021),
("clubs",1,"Which three clubs were relegated in 2020-21?","Fulham, West Brom and Sheffield United",["Fulham, Burnley and Sheffield United","West Brom, Newcastle and Sheffield United","Fulham, West Brom and Brighton"],"Sheffield United went down first.",S2021),
("clubs",2,"Which promoted club finished 9th in 2020-21 with 59 points?","Leeds United",["Fulham","West Bromwich Albion","Aston Villa"],"Marcelo Bielsa was their manager.",S2021),
("titles",2,"Where did Tottenham finish in 2020-21, their lowest since 2008-09?","7th",["5th","6th","9th"],"Mourinho was sacked in April.",S2021),
("titles",2,"Where did Liverpool finish in 2020-21 after a late run of eight wins in ten?","3rd",["4th","5th","2nd"],"They had been as low as 8th.",S2021),
("goals",2,"Who was second in the 2020-21 scoring charts with 22 goals?","Mohamed Salah",["Bruno Fernandes","Son Heung-min","Patrick Bamford"],"Harry Kane won the Golden Boot with 23.",S2021),
("goals",2,"Jamie Vardy scored a hat-trick as Leicester won 5-2 at which club in September 2020?","Manchester City",["Southampton","West Bromwich Albion","Burnley"],"City still won the title.",S2021),
("players",2,"Who won both the Player of the Season and FWA Footballer of the Year awards in 2021?","Rúben Dias",["Kevin De Bruyne","Harry Kane","Bruno Fernandes"],"De Bruyne won the PFA Players' award.",S2021),
("goals",3,"Which Tottenham player scored a hat-trick in a 4-0 win over Sheffield United in May 2021?","Gareth Bale",["Harry Kane","Son Heung-min","Lucas Moura"],"He was on loan from Real Madrid.",S2021),
("goals",3,"Which Manchester City forward scored a hat-trick in a 4-3 win at Newcastle in May 2021?","Ferran Torres",["Riyad Mahrez","Gabriel Jesus","Phil Foden"],"City were already champions.",S2021),
("goals",3,"Which Leicester striker scored a hat-trick against Sheffield United in March 2021?","Kelechi Iheanacho",["Jamie Vardy","Ayoze Pérez","Harvey Barnes"],"He was Player of the Month for March.",S2021),
("goals",3,"Which Everton striker scored a hat-trick against West Brom in September 2020?","Dominic Calvert-Lewin",["Richarlison","Moise Kean","Cenk Tosun"],"Everton won 5-2.",S2021),
("players",3,"Which West Ham loanee was Player of the Month for April 2021?","Jesse Lingard",["Michail Antonio","Tomáš Souček","Jarrod Bowen"],"West Ham finished 6th.",S2021),
("players",3,"Which Manchester City midfielder was Player of the Month in both January and February 2021?","İlkay Gündoğan",["Kevin De Bruyne","Phil Foden","Bernardo Silva"],"Guardiola won both manager awards.",S2021),
("players",3,"Which Newcastle midfielder was Player of the Month for May 2021?","Joe Willock",["Allan Saint-Maximin","Miguel Almirón","Jonjo Shelvey"],"He was on loan from Arsenal.",S2021),
("records",3,"Which Aston Villa midfielder got the most yellow cards in 2020-21, with 12?","John McGinn",["Douglas Luiz","Jack Grealish","Marvelous Nakamba"],"Lewis Dunk had the most reds, two.",S2021),
("players",3,"Which Chelsea goalkeeper kept 16 clean sheets in 2020-21?","Édouard Mendy",["Kepa Arrizabalaga","Willy Caballero","Robert Sánchez"],"Ederson had the most, 19.",S2021),
]

# ---------- FA Cup finals ----------
F06, F08, F11, F13 = W+"2006_FA_Cup_final", W+"2008_FA_Cup_final", W+"2011_FA_Cup_final", W+"2013_FA_Cup_final"
F16, F21, F24, F25 = W+"2016_FA_Cup_final", W+"2021_FA_Cup_final", W+"2024_FA_Cup_final", W+"2025_FA_Cup_final"
Q3 += [
("cups",1,"Which Liverpool captain scored twice in the 2006 FA Cup final, known as 'The Gerrard Final'?","Steven Gerrard",["Jamie Carragher","Peter Crouch","Djibril Cissé"],"His second came from about 35 yards in injury time.",F06),
("west-ham",1,"West Ham led the 2006 FA Cup final 2-0. What was the final score after extra time?","3-3",["2-2","3-2","4-3"],"Liverpool won the shoot-out 3-1.",F06),
("west-ham",2,"Who captained West Ham in the 2006 FA Cup final?","Nigel Reo-Coker",["Anton Ferdinand","Paul Konchesky","Marlon Harewood"],"Steven Gerrard captained Liverpool.",F06),
("west-ham",2,"Which West Ham striker scored in the first half of the 2006 FA Cup final?","Dean Ashton",["Marlon Harewood","Bobby Zamora","Teddy Sheringham"],"Jamie Carragher's own goal had already put West Ham ahead.",F06),
("west-ham",3,"Where was the 2006 FA Cup final between Liverpool and West Ham played?","Millennium Stadium, Cardiff",["Wembley Stadium","Old Trafford","Villa Park"],"It was the last final there before the new Wembley opened.",F06),
("cups",2,"Who scored the only goal of the 2008 FA Cup final for Portsmouth?","Nwankwo Kanu",["Sulley Muntari","Jermain Defoe","Niko Kranjčar"],"He was also man of the match.",F08),
("cups",2,"Who managed Portsmouth to the 2008 FA Cup?","Harry Redknapp",["Tony Adams","Alain Perrin","Avram Grant"],"Cardiff were managed by Dave Jones.",F08),
("cups",3,"Which Portsmouth captain lifted the FA Cup in 2008?","Sol Campbell",["David James","Sylvain Distin","Hermann Hreiðarsson"],"Bobby Robson presented the trophy.",F08),
("cups",1,"Which club did Manchester City beat in the 2011 FA Cup final?","Stoke City",["Manchester United","Bolton Wanderers","Wigan Athletic"],"It was City's first major trophy in 35 years.",F11),
("cups",3,"Who was man of the match in the 2011 FA Cup final?","Mario Balotelli",["Yaya Touré","Carlos Tevez","David Silva"],"Yaya Touré scored the winner.",F11),
("cups",3,"Which Manchester City defender was sent off in the 2013 FA Cup final?","Pablo Zabaleta",["Vincent Kompany","Gaël Clichy","Joleon Lescott"],"He got a second yellow card.",F13),
("cups",1,"Which club lost the 2016 FA Cup final to Manchester United after extra time?","Crystal Palace",["Everton","Watford","Chelsea"],"United won 2-1.",F16),
("cups",2,"Which Crystal Palace player scored first in the 2016 FA Cup final?","Jason Puncheon",["Yannick Bolasie","Wilfried Zaha","Connor Wickham"],"Juan Mata equalised three minutes later.",F16),
("managers",2,"Which Manchester United manager won the 2016 FA Cup and was sacked five days later?","Louis van Gaal",["David Moyes","José Mourinho","Ryan Giggs"],"José Mourinho replaced him.",F16),
("cups",3,"Which Manchester United defender was sent off in extra time of the 2016 FA Cup final?","Chris Smalling",["Phil Jones","Daley Blind","Marcos Rojo"],"He got a second yellow card.",F16),
("cups",2,"Whose late goal for Chelsea in the 2021 FA Cup final was ruled out for offside by VAR?","Ben Chilwell",["Mason Mount","Timo Werner","Kai Havertz"],"It went in off Wes Morgan.",F21),
("cups",3,"Who managed Leicester to their first FA Cup in 2021?","Brendan Rodgers",["Claudio Ranieri","Craig Shakespeare","Claude Puel"],"It was his seventh win from seven finals as a manager.",F21),
("cups",3,"Which Leicester goalkeeper and captain lifted the FA Cup in 2021?","Kasper Schmeichel",["Wes Morgan","Jamie Vardy","Jonny Evans"],"Prince William presented the trophy.",F21),
("cups",1,"Which two Manchester United teenagers scored in the 2024 FA Cup final?","Alejandro Garnacho and Kobbie Mainoo",["Rasmus Højlund and Kobbie Mainoo","Marcus Rashford and Alejandro Garnacho","Amad Diallo and Mason Mount"],"United beat Manchester City 2-1.",F24),
("cups",3,"Who scored Manchester City's late consolation in the 2024 FA Cup final?","Jérémy Doku",["Erling Haaland","Phil Foden","Julián Álvarez"],"He scored in the 87th minute.",F24),
("cups",2,"Who scored the only goal of the 2025 FA Cup final for Crystal Palace?","Eberechi Eze",["Jean-Philippe Mateta","Ismaïla Sarr","Marc Guéhi"],"He scored in the 16th minute.",F25),
("cups",2,"Which Crystal Palace goalkeeper saved a penalty in the 2025 FA Cup final?","Dean Henderson",["Vicente Guaita","Sam Johnstone","Wayne Hennessey"],"He saved from Omar Marmoush.",F25),
("cups",3,"Who was player of the match in the 2025 FA Cup final?","Daniel Muñoz",["Eberechi Eze","Dean Henderson","Marc Guéhi"],"Palace beat Manchester City 1-0.",F25),
]

# ---------- European and League Cup finals ----------
C05, C08, C12, C19 = W+"2005_UEFA_Champions_League_final", W+"2008_UEFA_Champions_League_final", W+"2012_UEFA_Champions_League_final", W+"2019_UEFA_Champions_League_final"
C21, C23, E19, E17, L13 = W+"2021_UEFA_Champions_League_final", W+"2023_UEFA_Champions_League_final", W+"2019_UEFA_Europa_League_final", W+"2017_UEFA_Europa_League_final", W+"2013_Football_League_Cup_final"
Q3 += [
("cups",1,"In which city did Liverpool win the 2005 Champions League final?","Istanbul",["Athens","Moscow","Madrid"],"They came back from 3-0 down against Milan.",C05),
("cups",1,"What was the half-time score in the 2005 Champions League final?","Milan 3-0 Liverpool",["Milan 2-0 Liverpool","Milan 1-0 Liverpool","Milan 3-1 Liverpool"],"Liverpool scored three in six minutes after the break.",C05),
("cups",2,"Which Liverpool goalkeeper saved Andriy Shevchenko's penalty to win the 2005 Champions League final?","Jerzy Dudek",["Pepe Reina","Chris Kirkland","Scott Carson"],"Liverpool won the shoot-out 3-2.",C05),
("cups",3,"Which Milan defender scored in the first minute of the 2005 Champions League final?","Paolo Maldini",["Alessandro Nesta","Jaap Stam","Cafu"],"He became the oldest scorer in the competition's history.",C05),
("cups",2,"Which Milan striker scored twice before half-time in the 2005 Champions League final?","Hernán Crespo",["Andriy Shevchenko","Filippo Inzaghi","Kaká"],"Milan led 3-0 at the break.",C05),
("cups",1,"In which city did Manchester United win the 2008 Champions League final?","Moscow",["Rome","Athens","Istanbul"],"It was the first all-English Champions League final.",C08),
("cups",2,"Which Chelsea captain slipped and hit the post in the 2008 Champions League final shoot-out?","John Terry",["Frank Lampard","Didier Drogba","Michael Ballack"],"Van der Sar later saved from Nicolas Anelka.",C08),
("cups",2,"Which Chelsea striker was sent off late in the 2008 Champions League final?","Didier Drogba",["Nicolas Anelka","Andriy Shevchenko","Salomon Kalou"],"He slapped Nemanja Vidić.",C08),
("cups",3,"Who managed Chelsea in the 2008 Champions League final?","Avram Grant",["José Mourinho","Guus Hiddink","Luiz Felipe Scolari"],"He had replaced Mourinho that season.",C08),
("cups",1,"Which London club won the 2012 Champions League final in Munich?","Chelsea",["Arsenal","Tottenham Hotspur","West Ham United"],"They were the first London club to win it.",C12),
("cups",2,"Which Chelsea goalkeeper saved Arjen Robben's extra-time penalty in the 2012 Champions League final?","Petr Čech",["Thibaut Courtois","Ross Turnbull","Hilário"],"He was the fans' man of the match.",C12),
("cups",3,"Which Chelsea captain missed the 2012 Champions League final through suspension?","John Terry",["Frank Lampard","Didier Drogba","Ashley Cole"],"He was sent off in the semi-final.",C12),
("cups",3,"Who scored Bayern's goal in the 2012 Champions League final?","Thomas Müller",["Arjen Robben","Mario Gómez","Franck Ribéry"],"Drogba equalised in the 88th minute.",C12),
("cups",2,"Which Tottenham player handled for the early penalty in the 2019 Champions League final?","Moussa Sissoko",["Toby Alderweireld","Jan Vertonghen","Danny Rose"],"Salah scored the penalty after 106 seconds.",C19),
("cups",2,"In which city was the 2019 Champions League final between Tottenham and Liverpool?","Madrid",["Kyiv","Lisbon","Istanbul"],"It was at the Estadio Metropolitano.",C19),
("cups",3,"Who was man of the match in the 2019 Champions League final?","Virgil van Dijk",["Mohamed Salah","Alisson","Divock Origi"],"Liverpool won 2-0.",C19),
("cups",2,"In which city was the 2021 Champions League final between Manchester City and Chelsea played?","Porto",["Istanbul","Lisbon","Saint Petersburg"],"It was moved from Istanbul.",C21),
("cups",3,"Who was man of the match in the 2021 Champions League final?","N'Golo Kanté",["Kai Havertz","Mason Mount","Édouard Mendy"],"Chelsea won 1-0.",C21),
("cups",1,"Manchester City completed the treble in 2023 by beating which club in the Champions League final?","Inter Milan",["Real Madrid","Bayern Munich","AC Milan"],"Rodri scored the only goal.",C23),
("cups",3,"Which City player went off injured in the 36th minute of the 2023 Champions League final?","Kevin De Bruyne",["John Stones","Jack Grealish","Kyle Walker"],"Phil Foden replaced him.",C23),
("cups",2,"Which Chelsea player scored twice in the 2019 Europa League final?","Eden Hazard",["Olivier Giroud","Pedro","Ross Barkley"],"Giroud and Pedro also scored.",E19),
("cups",3,"In which city was the 2019 Europa League final between Chelsea and Arsenal?","Baku",["Kyiv","Bucharest","Lyon"],"It was the first European final in Azerbaijan.",E19),
("cups",3,"Which goalkeeper played his last game in the 2019 Europa League final?","Petr Čech",["Bernd Leno","Kepa Arrizabalaga","David Ospina"],"He played for Arsenal.",E19),
("cups",2,"Which two players scored for Manchester United in the 2017 Europa League final?","Paul Pogba and Henrikh Mkhitaryan",["Marcus Rashford and Juan Mata","Zlatan Ibrahimović and Paul Pogba","Wayne Rooney and Anthony Martial"],"United beat Ajax 2-0.",E17),
("cups",3,"Who was man of the match in the 2017 Europa League final?","Ander Herrera",["Paul Pogba","Henrikh Mkhitaryan","Marouane Fellaini"],"It was United's first Europa League title.",E17),
("cups",3,"Who was man of the match as Swansea beat Bradford 5-0 in the 2013 League Cup final?","Nathan Dyer",["Michu","Jonathan de Guzmán","Ashley Williams"],"Swansea were the first non-English club to win it.",L13),
("cups",3,"Which Premier League club did fourth-tier Bradford beat on penalties on the way to the 2013 League Cup final?","Arsenal",["Chelsea","Wigan Athletic","Aston Villa"],"They also beat Wigan on penalties.",L13),
]

# ---------- Managers and players: Wenger, Guardiola, Vardy, Torres ----------
AW, PG, JV, FT = W+"Ars%C3%A8ne_Wenger", W+"Pep_Guardiola", W+"Jamie_Vardy", W+"Fernando_Torres"
Q3 += [
("managers",1,"What nationality is Arsène Wenger?","French",["Swiss","Belgian","German"],"He was born in Strasbourg in 1949.",AW),
("managers",1,"Which nickname was Arsène Wenger known by?","Le Professeur",["The Special One","Il Mister","The Tinkerman"],"He managed Arsenal from 1996 to 2018.",AW),
("managers",2,"Which club did Arsène Wenger manage immediately before Arsenal?","Nagoya Grampus Eight",["Monaco","Nancy","Strasbourg"],"He won the Emperor's Cup in Japan.",AW),
("managers",2,"How many times did Arsène Wenger win the FA Cup, a record for a manager?","Seven",["Five","Six","Eight"],"He managed Arsenal for 22 years.",AW),
("managers",3,"Which French club did Arsène Wenger lead to the league title in his first season there?","Monaco",["Nancy","Bordeaux","Marseille"],"They finished six points ahead of Bordeaux.",AW),
("managers",3,"What role has Arsène Wenger held at FIFA since November 2019?","Chief of Global Football Development",["Head of Refereeing","Technical Director","Vice-President"],"He left Arsenal in 2018.",AW),
("managers",1,"Which club did Pep Guardiola captain as a player?","Barcelona",["Roma","Brescia","Real Madrid"],"He was captain from 1997 to 2001.",PG),
("managers",2,"Pep Guardiola won the Bundesliga in each of his three seasons with which club?","Bayern Munich",["Borussia Dortmund","Bayer Leverkusen","RB Leipzig"],"He was there from 2013 to 2016.",PG),
("managers",2,"How old was Pep Guardiola when he won the 2009 Champions League, the youngest manager to do so?","37",["35","39","41"],"Barcelona won the cup, league and Champions League that season.",PG),
("managers",3,"How many Premier League titles did Pep Guardiola win at Manchester City?","Six",["Four","Five","Seven"],"He won 20 major trophies in ten years at the club.",PG),
("managers",3,"Which of these clubs did Pep Guardiola play for after leaving Barcelona?","Roma",["Juventus","Lazio","Valencia"],"He also played for Brescia, Al-Ahli and Dorados.",PG),
("players",1,"Which club signed Jamie Vardy from Fleetwood Town in 2012?","Leicester City",["Sheffield Wednesday","Sheffield United","Burnley"],"The reported £1 million fee was a non-League record.",JV),
("players",2,"Which club released Jamie Vardy at the age of 16?","Sheffield Wednesday",["Sheffield United","Leeds United","Rotherham United"],"He later played non-League football.",JV),
("players",2,"How old was Jamie Vardy when he won the 2019-20 Golden Boot, the oldest winner?","33",["31","32","35"],"He scored 23 goals.",JV),
("players",3,"Which non-League club did Jamie Vardy play for from 2006 to 2010?","Stocksbridge Park Steels",["FC Halifax Town","Fleetwood Town","Kidderminster Harriers"],"Halifax then signed him for £15,000.",JV),
("players",3,"Jamie Vardy scored England's equaliser against which country at Euro 2016?","Wales",["Russia","Slovakia","Iceland"],"He won 26 England caps.",JV),
("players",1,"Which nickname was Fernando Torres known by?","El Niño",["El Pistolero","El Mago","El Tren"],"It means 'The Kid'.",FT),
("transfers",1,"Which club signed Fernando Torres from Liverpool in January 2011 for a British record £50 million?","Chelsea",["Real Madrid","Manchester City","Barcelona"],"He won the Champions League there in 2012.",FT),
("players",2,"Fernando Torres won the Golden Boot at which tournament?","Euro 2012",["Euro 2008","2010 World Cup","2014 World Cup"],"Spain won it.",FT),
("players",3,"Which Japanese club did Fernando Torres finish his career at?","Sagan Tosu",["Vissel Kobe","Nagoya Grampus","Urawa Red Diamonds"],"He retired after the 2019 season.",FT),
]

# ---------- Players: Agüero, Van Dijk, Čech, Vieira ----------
SA, VD, PC, PV = W+"Sergio_Ag%C3%BCero", W+"Virgil_van_Dijk", W+"Petr_%C4%8Cech", W+"Patrick_Vieira"
Q3 += [
("players",1,"What nationality is Sergio Agüero?","Argentine",["Uruguayan","Spanish","Chilean"],"He was born in Buenos Aires in 1988.",SA),
("records",2,"Who holds the record for most Premier League hat-tricks, with 12?","Sergio Agüero",["Alan Shearer","Harry Kane","Robbie Fowler"],"He scored 184 Premier League goals.",SA),
("players",2,"Which club did Sergio Agüero join on a free transfer in 2021, the year he retired?","Barcelona",["Independiente","Atlético Madrid","Inter Miami"],"Heart problems ended his career at 33.",SA),
("players",3,"What shirt number did Sergio Agüero wear in his first season at Manchester City?","16",["10","9","19"],"City won the title that season.",SA),
("players",3,"Which Argentine club gave Sergio Agüero his debut at 15?","Independiente",["River Plate","Boca Juniors","Racing Club"],"He was the youngest player in Argentine Primera División history.",SA),
("players",1,"What nationality is Virgil van Dijk?","Dutch",["Belgian","German","Danish"],"He was born in Breda in 1991.",VD),
("players",2,"Virgil van Dijk scored the winner on his Liverpool debut against which club?","Everton",["Manchester United","Manchester City","Burnley"],"It was an FA Cup tie in January 2018.",VD),
("players",2,"Which Scottish club did Virgil van Dijk play for before Southampton?","Celtic",["Rangers","Aberdeen","Hearts"],"He won the Scottish Premiership there.",VD),
("cups",2,"Virgil van Dijk headed the only goal of the 2024 League Cup final against which club?","Chelsea",["Arsenal","Manchester City","Newcastle United"],"It was his first trophy as Liverpool captain.",VD),
("players",3,"Virgil van Dijk is the only defender to win which award, in 2019?","UEFA Men's Player of the Year",["Ballon d'Or","FIFA World Player of the Year","Golden Foot"],"He was runner-up for the 2019 Ballon d'Or.",VD),
("players",1,"Which country did Petr Čech play for?","Czech Republic",["Slovakia","Poland","Croatia"],"He won a national record 124 caps.",PC),
("players",2,"What did Petr Čech wear on his head after fracturing his skull in 2006?","A rugby-style headguard",["A face mask","A cap","A bandana"],"He collided with Reading's Stephen Hunt.",PC),
("records",2,"How many clean sheets did Petr Čech keep in 2004-05, a Golden Glove record?","24",["20","21","26"],"He won it in his first Chelsea season.",PC),
("transfers",2,"Which club did Petr Čech join from Chelsea in 2015?","Arsenal",["Tottenham Hotspur","Real Madrid","Sparta Prague"],"He won the Golden Glove with both clubs.",PC),
("players",3,"Which sport did Petr Čech take up as a goaltender after football?","Ice hockey",["Handball","Water polo","Lacrosse"],"He kept a Premier League record 202 clean sheets.",PC),
("players",2,"In which country was Patrick Vieira born?","Senegal",["France","Mali","Ivory Coast"],"He was born in Dakar but played for France.",PV),
("transfers",2,"Which club did Arsenal sign Patrick Vieira from in 1996?","AC Milan",["Cannes","Juventus","Monaco"],"He played only five first-team games for Milan.",PV),
("cups",2,"Patrick Vieira's last kick for Arsenal won which trophy?","The 2005 FA Cup",["The 2004 Premier League","The 2003 FA Cup","The 2005 Community Shield"],"It was the winning penalty in the shoot-out against Manchester United.",PV),
("transfers",3,"Which club did Patrick Vieira join from Arsenal in 2005?","Juventus",["Inter Milan","Real Madrid","Manchester City"],"He later won three Serie A titles with Inter.",PV),
("players",3,"Which club did Patrick Vieira finish his playing career at, in 2011?","Manchester City",["Inter Milan","New York City FC","Nice"],"He came on in their 2011 FA Cup final win.",PV),
]

# ---------- Players: Henry, Shearer, Rooney, Lampard ----------
TH, AS, WR, FL = W+"Thierry_Henry", W+"Alan_Shearer", W+"Wayne_Rooney", W+"Frank_Lampard"
Q3 += [
("players",1,"Who is Arsenal's all-time leading scorer, with 228 goals?","Thierry Henry",["Ian Wright","Robin van Persie","Dennis Bergkamp"],"175 of them came in the Premier League.",TH),
("players",2,"What shirt number did Thierry Henry wear at Arsenal?","14",["9","10","12"],"He wore 12 on his 2012 loan return.",TH),
("players",2,"Which American club did Thierry Henry join in 2010?","New York Red Bulls",["LA Galaxy","Seattle Sounders","Toronto FC"],"He had left Barcelona.",TH),
("players",3,"Which French club gave Thierry Henry his professional debut in 1994?","Monaco",["Paris Saint-Germain","Lyon","Marseille"],"He won Ligue 1 with them in 1996-97.",TH),
("players",1,"Who is the Premier League's all-time record goalscorer, with 260 goals?","Alan Shearer",["Wayne Rooney","Harry Kane","Andy Cole"],"He played for Blackburn and Newcastle.",AS),
("transfers",1,"Which club signed Alan Shearer from Blackburn for a world-record £15 million in 1996?","Newcastle United",["Manchester United","Liverpool","Arsenal"],"He was born in Newcastle.",AS),
("titles",2,"Alan Shearer won the Premier League with which club?","Blackburn Rovers",["Newcastle United","Southampton","Manchester United"],"They won it in 1994-95.",AS),
("players",2,"Which Blackburn strike partner formed the 'SAS' with Alan Shearer?","Chris Sutton",["Mike Newell","Kevin Gallacher","Stuart Ripley"],"Blackburn won the 1994-95 title.",AS),
("players",3,"Whose 49-year-old Newcastle scoring record did Alan Shearer break in 2006?","Jackie Milburn",["Malcolm Macdonald","Peter Beardsley","Hughie Gallacher"],"He finished on 206 goals for the club.",AS),
("players",3,"Alan Shearer scored a hat-trick on his full Southampton debut, aged 17, against which club?","Arsenal",["Chelsea","Liverpool","Everton"],"Southampton won 4-2.",AS),
("players",1,"Who is Manchester United's all-time top scorer, with 253 goals?","Wayne Rooney",["Bobby Charlton","Ryan Giggs","Cristiano Ronaldo"],"He won five Premier League titles with the club.",WR),
("goals",2,"Wayne Rooney's first Premier League goal, a last-minute winner in 2002, came against which club?","Arsenal",["Tottenham Hotspur","Leeds United","Liverpool"],"It made him the youngest Premier League scorer at the time.",WR),
("goals",2,"Wayne Rooney's famous bicycle kick in February 2011 came against which club?","Manchester City",["Liverpool","Arsenal","Chelsea"],"It won BBC Goal of the Season.",WR),
("players",2,"Wayne Rooney scored a hat-trick on his Manchester United debut against which club?","Fenerbahçe",["Galatasaray","Porto","Celtic"],"United won the Champions League game 6-2.",WR),
("players",3,"Which club was Wayne Rooney playing for when he retired in January 2021?","Derby County",["Everton","D.C. United","Birmingham City"],"He became Derby's manager.",WR),
("records",3,"Who is the only player with both 200 Premier League goals and 100 assists?","Wayne Rooney",["Alan Shearer","Frank Lampard","Harry Kane"],"He played for Everton and Manchester United.",WR),
("players",1,"Who is Chelsea's all-time leading goalscorer, with 211 goals?","Frank Lampard",["Didier Drogba","Kerry Dixon","Bobby Tambling"],"He joined from West Ham in 2001.",FL),
("west-ham",1,"Frank Lampard's father also played for which club?","West Ham United",["Chelsea","Tottenham Hotspur","Millwall"],"Frank Lampard Sr. was assistant coach when his son joined.",FL),
("transfers",2,"How much did Chelsea pay West Ham for Frank Lampard in 2001?","£11 million",["£6 million","£15 million","£18 million"],"He made his Chelsea debut against Newcastle.",FL),
("cups",2,"Frank Lampard scored the winner in the 2010 FA Cup final against which club?","Portsmouth",["Everton","Manchester United","Aston Villa"],"Chelsea won 1-0 to complete the double.",FL),
("records",2,"Who holds the record for most Premier League goals by a midfielder, with 177?","Frank Lampard",["Steven Gerrard","Paul Scholes","Kevin De Bruyne"],"He also has 102 Premier League assists.",FL),
("west-ham",3,"Which club did Frank Lampard spend a loan spell at in 1995 while at West Ham?","Swansea City",["Cardiff City","Bournemouth","Brentford"],"He made his West Ham debut in January 1996.",FL),
("managers",3,"Frank Lampard won the 2025-26 Championship as manager of which club?","Coventry City",["Derby County","Leeds United","Sunderland"],"He took the job in 2024.",FL),
]

# ---------- Players: Salah, De Bruyne, Kane, Haaland ----------
MS, KD, HK, EH = W+"Mohamed_Salah", W+"Kevin_De_Bruyne", W+"Harry_Kane", W+"Erling_Haaland"
Q3 += [
("players",1,"Which nickname is Mohamed Salah known by?","The Egyptian King",["The Pharaoh","The Prince of Cairo","Mo Magic"],"He joined Liverpool in 2017.",MS),
("players",2,"Which Premier League club did Mohamed Salah play for before Liverpool?","Chelsea",["Tottenham Hotspur","West Ham United","Arsenal"],"He was the first Egyptian to sign for them, in 2014.",MS),
("players",2,"Which Swiss club did Mohamed Salah join in 2012?","Basel",["Young Boys","Grasshoppers","Zürich"],"He won the Swiss Super League there.",MS),
("players",3,"What shirt number did Mohamed Salah wear at Fiorentina, in honour of the Port Said riot victims?","74",["17","11","19"],"He later wore 11 at Roma.",MS),
("players",3,"Which Real Madrid defender's challenge injured Mohamed Salah in the 2018 Champions League final?","Sergio Ramos",["Raphaël Varane","Marcelo","Dani Carvajal"],"Liverpool lost 3-1.",MS),
("players",1,"What nationality is Kevin De Bruyne?","Belgian",["Dutch","German","Danish"],"He was born in Drongen in 1991.",KD),
("transfers",2,"Which German club did Manchester City sign Kevin De Bruyne from in 2015?","VfL Wolfsburg",["Bayer Leverkusen","Borussia Dortmund","Werder Bremen"],"The fee was a club record.",KD),
("players",2,"Which Premier League club did Kevin De Bruyne sign for in 2012, before Manchester City?","Chelsea",["Tottenham Hotspur","Liverpool","Everton"],"He stayed at Genk on loan for the rest of that season.",KD),
("records",2,"In 2019-20 Kevin De Bruyne's 20 assists equalled whose Premier League season record?","Thierry Henry",["Cesc Fàbregas","Frank Lampard","Ryan Giggs"],"He was Player of the Season.",KD),
("players",3,"Which Italian club did Kevin De Bruyne join on a free transfer in 2025?","Napoli",["Inter Milan","Juventus","AC Milan"],"He had spent ten years at Manchester City.",KD),
("players",3,"Kevin De Bruyne set a Bundesliga record in 2014-15 with how many assists?","21",["16","18","24"],"He played for Wolfsburg.",KD),
("players",1,"Which club did Harry Kane join in 2023 for a Bundesliga-record fee?","Bayern Munich",["Real Madrid","Manchester United","Borussia Dortmund"],"He left Tottenham as their all-time top scorer.",HK),
("players",2,"Which club's academy released Harry Kane as a boy?","Arsenal",["West Ham United","Chelsea","Watford"],"He went on to star for Tottenham.",HK),
("players",2,"Which of these clubs did Harry Kane NOT go on loan to?","Brentford",["Leyton Orient","Millwall","Leicester City"],"His first loan was at Leyton Orient in 2011.",HK),
("players",3,"Who was Harry Kane's childhood idol?","Teddy Sheringham",["Alan Shearer","Jermain Defoe","Michael Owen"],"Both played for Tottenham.",HK),
("players",1,"What nationality is Erling Haaland?","Norwegian",["Danish","Swedish","English"],"He was born in Leeds while his father played there.",EH),
("players",2,"Erling Haaland's father played for which English club when Erling was born?","Leeds United",["Manchester City","Nottingham Forest","Leicester City"],"He was born in Leeds in 2000.",EH),
("players",2,"Erling Haaland scored twice on his Premier League debut, away at which club?","West Ham United",["Bournemouth","Newcastle United","Crystal Palace"],"City won 2-0 in August 2022.",EH),
("players",3,"Which Austrian club did Erling Haaland play for before Dortmund?","Red Bull Salzburg",["Rapid Vienna","Austria Vienna","Sturm Graz"],"He scored a first-half hat-trick on his Champions League debut.",EH),
("records",3,"How many goals in all competitions did Erling Haaland score in 2022-23, a Premier League player record?","52",["44","48","56"],"36 came in the league.",EH),
]

# ---------- Players: Gerrard, Drogba, Ronaldo, Giggs ----------
SG, DD, CR, RG = W+"Steven_Gerrard", W+"Didier_Drogba", W+"Cristiano_Ronaldo", W+"Ryan_Giggs"
Q3 += [
("players",1,"Which major trophy did Steven Gerrard never win with Liverpool?","Premier League",["Champions League","FA Cup","League Cup"],"He won nine trophies at the club.",SG),
("players",2,"Who did Steven Gerrard replace as Liverpool captain in October 2003?","Sami Hyypiä",["Jamie Carragher","Robbie Fowler","Michael Owen"],"He captained Liverpool until 2015.",SG),
("players",2,"Which American club did Steven Gerrard join after leaving Liverpool in 2015?","LA Galaxy",["New York Red Bulls","Chicago Fire","Orlando City"],"He played there until 2016.",SG),
("managers",2,"Steven Gerrard won a league title as manager of which club?","Rangers",["Aston Villa","Celtic","Al-Ettifaq"],"They went unbeaten in the league.",SG),
("players",3,"How many England caps did Steven Gerrard win?","114",["98","106","125"],"He captained England 38 times.",SG),
("players",1,"Which country did Didier Drogba captain?","Ivory Coast",["Ghana","Cameroon","Senegal"],"He is their all-time top scorer.",DD),
("records",2,"Who became the first African player to score 100 Premier League goals, in 2012?","Didier Drogba",["Yaya Touré","Emmanuel Adebayor","Sadio Mané"],"He won two Golden Boots with Chelsea.",DD),
("records",3,"Didier Drogba was the first player to score in how many FA Cup finals?","Four",["Three","Five","Six"],"His fourth came in 2012.",DD),
("players",3,"Which club did Didier Drogba play for and part-own in 2017?","Phoenix Rising",["Montreal Impact","Galatasaray","Shanghai Shenhua"],"He retired in 2018 aged 40.",DD),
("players",1,"Which shirt number was Cristiano Ronaldo given at Manchester United?","7",["9","10","28"],"He asked for 28, his Sporting number.",CR),
("cups",2,"Cristiano Ronaldo opened the scoring in the 2004 FA Cup final against which club?","Millwall",["Arsenal","Southampton","Chelsea"],"United won 3-0.",CR),
("players",3,"Cristiano Ronaldo made his Manchester United debut as a substitute against which club?","Bolton Wanderers",["Portsmouth","Newcastle United","Leicester City"],"United won 4-0 in August 2003.",CR),
("players",1,"Which country did Ryan Giggs play for?","Wales",["England","Scotland","Republic of Ireland"],"He won 64 caps and later managed them.",RG),
("players",2,"Which club was Ryan Giggs at before joining Manchester United at 14?","Manchester City",["Cardiff City","Swansea City","Everton"],"He signed for United on his 14th birthday.",RG),
("players",2,"Ryan Giggs scored a famous solo goal in the 1999 FA Cup semi-final replay against which club?","Arsenal",["Chelsea","Newcastle United","Tottenham Hotspur"],"He celebrated by whipping off his shirt.",RG),
("players",3,"How many competitive appearances did Ryan Giggs make for Manchester United, a club record?","963",["758","842","1,012"],"He played for them from 1990 to 2014.",RG),
]

# ---------- West Ham players: Noble, Rice, Bowen, Antonio, Di Canio ----------
MN, DR, JB, MA, PD = W+"Mark_Noble", W+"Declan_Rice", W+"Jarrod_Bowen", W+"Michail_Antonio", W+"Paolo_Di_Canio"
Q3 += [
("west-ham",1,"In which part of London was Mark Noble born?","Canning Town",["Stratford","Barking","Romford"],"He joined West Ham's youth set-up in 2000.",MN),
("west-ham",2,"How many appearances did Mark Noble make for West Ham?","550",["412","488","617"],"414 of them were in the Premier League.",MN),
("west-ham",2,"What title did West Ham fans vote Mark Noble for the 2010s?","Hammer of the Decade",["Hammer of the Century","Mr West Ham","Iron of the Era"],"He also won Hammer of the Year twice.",MN),
("west-ham",3,"Which club did Mark Noble score his first professional goal for, on loan?","Ipswich Town",["Hull City","Southend United","Norwich City"],"He also had a loan spell at Hull in 2006.",MN),
("west-ham",3,"Whose departure in 2015 led to Mark Noble being named West Ham club captain?","Kevin Nolan",["Matthew Upson","Scott Parker","Carlton Cole"],"He was captain for seven years.",MN),
("west-ham",3,"Which club's academy did Mark Noble join at 11, before West Ham?","Arsenal",["Tottenham Hotspur","Chelsea","Millwall"],"He moved from Barking Colts.",MN),
("west-ham",1,"Which club's academy released Declan Rice at 14 before he joined West Ham?","Chelsea",["Arsenal","Fulham","Tottenham Hotspur"],"He joined West Ham's academy in 2013.",DR),
("west-ham",2,"Which country did Declan Rice play for before switching to England?","Republic of Ireland",["Scotland","Wales","Northern Ireland"],"His Ireland debut was against Turkey in 2018.",DR),
("west-ham",2,"Declan Rice's first West Ham goal won a game 1-0 against which club?","Arsenal",["Tottenham Hotspur","Chelsea","Liverpool"],"It came in January 2019.",DR),
("west-ham",2,"How much did Arsenal pay West Ham for Declan Rice in 2023?","An initial £100 million",["An initial £75 million","An initial £85 million","An initial £120 million"],"It could rise by £5 million.",DR),
("west-ham",3,"How many times did Declan Rice win Hammer of the Year?","Three",["Two","Four","One"],"He won it in 2019-20, 2021-22 and 2022-23.",DR),
("west-ham",3,"Declan Rice's famous run and finish in April 2023 came against which club?","Gent",["AZ Alkmaar","Fiorentina","AEK Larnaca"],"He carried the ball more than 50 metres.",DR),
("west-ham",2,"Which non-League club gave Jarrod Bowen his start?","Hereford United",["Kidderminster Harriers","Forest Green Rovers","Barnet"],"He joined Hull after Hereford were expelled from the Conference.",JB),
("west-ham",2,"Jarrod Bowen scored West Ham's first Premier League hat-trick at the London Stadium, against which club?","Brentford",["Fulham","Burnley","Wolverhampton Wanderers"],"West Ham won 4-2 in February 2024.",JB),
("west-ham",3,"Who was the last West Ham player before Jarrod Bowen to record ten goals and ten assists in a season?","Dimitri Payet",["Manuel Lanzini","Marko Arnautović","Felipe Anderson"],"Bowen did it in 2021-22.",JB),
("west-ham",3,"Whose West Ham record for goal involvements did Jarrod Bowen break in January 2026?","Michail Antonio",["Mark Noble","Paolo Di Canio","Carlton Cole"],"Bowen reached 103.",JB),
("west-ham",3,"Who did Jarrod Bowen succeed as West Ham captain in August 2024?","Kurt Zouma",["Declan Rice","Aaron Cresswell","Tomáš Souček"],"He was Hammer of the Year for 2023-24.",JB),
("west-ham",2,"Michail Antonio became the first West Ham player to score four in a Premier League game, against which club?","Norwich City",["Southampton","Leicester City","Burnley"],"West Ham won 4-0 in July 2020.",MA),
("west-ham",2,"Whose club record for Premier League goals did Michail Antonio pass in August 2021?","Paolo Di Canio",["Carlton Cole","Frédéric Kanouté","Marko Arnautović"],"He scored twice against Leicester.",MA),
("west-ham",3,"Michail Antonio's West Ham debut was a 2-1 win at which ground in September 2015?","Etihad Stadium",["Anfield","Old Trafford","Emirates Stadium"],"He replaced Victor Moses.",MA),
("west-ham",3,"Which club did Michail Antonio sign for in September 2026?","Watford",["Nottingham Forest","Reading","Sheffield Wednesday"],"He left West Ham in 2025.",MA),
("west-ham",3,"In which season was Michail Antonio Hammer of the Year?","2016-17",["2015-16","2019-20","2020-21"],"He had joined from Nottingham Forest.",MA),
("west-ham",1,"What nationality is Paolo Di Canio?","Italian",["Spanish","Argentine","Portuguese"],"He was born in Rome in 1968.",PD),
("west-ham",2,"Which club did West Ham sign Paolo Di Canio from in January 1999?","Sheffield Wednesday",["Celtic","Lazio","Juventus"],"Harry Redknapp signed him for £1.5 million.",PD),
("west-ham",2,"Paolo Di Canio won which award for stopping play when Everton's goalkeeper was injured?","FIFA Fair Play Award",["Ballon d'Or","PFA Merit Award","UEFA President's Award"],"It happened in December 2000.",PD),
("west-ham",3,"Which club did Paolo Di Canio manage from 2011 to 2013?","Swindon Town",["Sunderland","Lazio","Sheffield Wednesday"],"He then went to Sunderland.",PD),
("west-ham",3,"Which Scottish club did Paolo Di Canio play for in 1996-97?","Celtic",["Rangers","Hearts","Aberdeen"],"He won the SPFA Player of the Year.",PD),
]

# ---------- 2005-06 season ----------
S0506 = W+"2005%E2%80%9306_FA_Premier_League"
Q3 += [
("titles",1,"Which club won the 2005-06 Premier League, retaining their title?","Chelsea",["Manchester United","Liverpool","Arsenal"],"It was their second Premier League title.",S0506),
("goals",1,"Who won the 2005-06 Golden Boot with 27 goals?","Thierry Henry",["Ruud van Nistelrooy","Darren Bent","Wayne Rooney"],"It was presented at Arsenal's last game at Highbury.",S0506),
("clubs",1,"Which stadium did Arsenal leave at the end of 2005-06?","Highbury",["White Hart Lane","Upton Park","Maine Road"],"They moved to the Emirates Stadium.",S0506),
("west-ham",1,"Which club were promoted to the Premier League with Sunderland and Wigan for 2005-06?","West Ham United",["Ipswich Town","Leicester City","Crystal Palace"],"West Ham reached the FA Cup final that season.",S0506),
("titles",2,"Where did Liverpool finish in 2005-06?","3rd",["2nd","4th","5th"],"They had 82 points, one behind Manchester United.",S0506),
("clubs",2,"Which three clubs were relegated in 2005-06?","Birmingham, West Brom and Sunderland",["Birmingham, Portsmouth and Sunderland","West Brom, Wigan and Sunderland","Charlton, West Brom and Sunderland"],"Sunderland finished bottom on 15 points.",S0506),
("west-ham",2,"How did West Ham qualify for the UEFA Cup in 2006?","As FA Cup runners-up",["By finishing 6th","Through the Fair Play ranking","By winning the Intertoto Cup"],"FA Cup winners Liverpool had already qualified for the Champions League.",S0506),
("records",2,"How many points did bottom club Sunderland get in 2005-06?","15",["11","19","23"],"They won only three games.",S0506),
("titles",2,"How many of their first 16 games did Chelsea win in 2005-06?","14",["10","12","16"],"They won the title by eight points.",S0506),
("players",3,"Which Charlton striker was the first Player of the Month of 2005-06?","Darren Bent",["Jason Euell","Dennis Rommedahl","Marcus Bent"],"Stuart Pearce was Manager of the Month.",S0506),
("moments",3,"Bottom club Sunderland drew 1-1 at Old Trafford in April 2006, ending whose title hopes?","Manchester United",["Liverpool","Arsenal","Chelsea"],"Chelsea retained the title.",S0506),
("clubs",3,"Which club won the 2005-06 Fair Play League?","Charlton Athletic",["Arsenal","Fulham","Everton"],"Blackburn were the least sporting side.",S0506),
("clubs",3,"Which club had the lowest average home attendance in 2005-06, 19,840?","Portsmouth",["Wigan Athletic","Fulham","Charlton Athletic"],"Manchester United had the highest, 68,765.",S0506),
("managers",3,"Which Liverpool manager was Manager of the Month for November and December 2005?","Rafael Benítez",["Gérard Houllier","Roy Hodgson","Kenny Dalglish"],"Liverpool won the FA Cup that season.",S0506),
("players",3,"Who was Premier League Player of the Month for April 2006?","Steven Gerrard",["Wayne Rooney","Thierry Henry","John Terry"],"Harry Redknapp was Manager of the Month.",S0506),
]

# ---------- 2006-07 season ----------
S0607 = W+"2006%E2%80%9307_FA_Premier_League"
Q3 += [
("players",1,"Who was the Premier League Player of the Season for 2006-07?","Cristiano Ronaldo",["Didier Drogba","Cesc Fàbregas","Steven Gerrard"],"He also won four other individual awards that season.",S0607),
("west-ham",2,"How much were West Ham fined by the Premier League over the Carlos Tevez affair?","£5.5 million",["£1 million","£10 million","£25 million"],"Tevez was found to have been ineligible.",S0607),
("clubs",2,"Which three clubs were relegated in 2006-07?","Sheffield United, Charlton and Watford",["Sheffield United, West Ham and Watford","Charlton, Wigan and Watford","Sheffield United, Charlton and Fulham"],"Watford finished bottom on 28 points.",S0607),
("records",2,"In February 2007 the league dropped which name and became simply the Premier League?","Premiership",["FA Carling Premiership","Premier Division","First Division"],"It also got a new logo and typeface.",S0607),
("titles",2,"How many points did Manchester United finish with in 2006-07?","89",["83","86","91"],"Chelsea were second on 83.",S0607),
("managers",2,"Who did Charlton appoint as manager on Christmas Eve 2006?","Alan Pardew",["Iain Dowie","Les Reed","Alan Curbishley"],"Charlton were relegated.",S0607),
("players",3,"Who kept the most clean sheets in 2006-07, with 19?","Pepe Reina",["Petr Čech","Edwin van der Sar","Paul Robinson"],"He played for Liverpool.",S0607),
("players",3,"Who scored the last goal of 2006-07, a penalty for Liverpool against Charlton?","Harry Kewell",["Peter Crouch","Steven Gerrard","Dirk Kuyt"],"It was on 13 May 2007.",S0607),
("managers",3,"Which Reading manager was Manager of the Month twice in 2006-07?","Steve Coppell",["Brendan Rodgers","Brian McDermott","Alan Pardew"],"Reading finished 8th in their first top-flight season.",S0607),
("players",3,"Which two Tottenham strikers shared Player of the Month for April 2007?","Robbie Keane and Dimitar Berbatov",["Jermain Defoe and Robbie Keane","Dimitar Berbatov and Darren Bent","Mido and Jermain Defoe"],"Martin O'Neill was Manager of the Month.",S0607),
("clubs",3,"Which club had the most defeats in 2006-07, 21, but still stayed up?","West Ham United",["Wigan Athletic","Fulham","Charlton Athletic"],"They won seven of their last nine games.",S0607),
]

# ---------- 2007-08 season ----------
S0708 = W+"2007%E2%80%9308_Premier_League"
Q3 += [
("titles",1,"Which club won the 2007-08 Premier League?","Manchester United",["Chelsea","Arsenal","Liverpool"],"They beat Wigan 2-0 on the final day.",S0708),
("clubs",1,"Which club won just one league game in 2007-08 and finished on 11 points?","Derby County",["Birmingham City","Reading","Sunderland"],"It is the lowest total in top-flight history.",S0708),
("players",1,"Who won the PFA Players' Player and FWA Footballer of the Year awards in 2008?","Cristiano Ronaldo",["Fernando Torres","Cesc Fàbregas","Frank Lampard"],"He won both for a second season in a row.",S0708),
("clubs",2,"Which three clubs were relegated in 2007-08?","Reading, Birmingham and Derby",["Reading, Fulham and Derby","Bolton, Birmingham and Derby","Sunderland, Birmingham and Derby"],"Derby went down in March.",S0708),
("goals",2,"Which two players were joint second in the 2007-08 scoring charts with 24?","Emmanuel Adebayor and Fernando Torres",["Fernando Torres and Wayne Rooney","Emmanuel Adebayor and Roque Santa Cruz","Frank Lampard and Fernando Torres"],"Cristiano Ronaldo won the Golden Boot with 31.",S0708),
("goals",2,"Which Blackburn striker scored 19 league goals in 2007-08?","Roque Santa Cruz",["Benni McCarthy","Jason Roberts","David Bentley"],"He was Player of the Month for December.",S0708),
("players",2,"Who won the 2008 PFA Young Player of the Year?","Cesc Fàbregas",["Micah Richards","Gabriel Agbonlahor","Ashley Young"],"He played for Arsenal.",S0708),
("goals",3,"Which Portsmouth striker scored two hat-tricks in 2007-08?","Benjani",["Jermain Defoe","Kanu","David Nugent"],"Torres and Adebayor also scored two each.",S0708),
("players",3,"Which Manchester City defender was the first Player of the Month of 2007-08?","Micah Richards",["Richard Dunne","Vedran Ćorluka","Nedum Onuoha"],"Sven-Göran Eriksson was Manager of the Month.",S0708),
("players",3,"Which Aston Villa winger was Player of the Month for April 2008?","Ashley Young",["Gabriel Agbonlahor","Stewart Downing","Gareth Barry"],"Avram Grant was Manager of the Month.",S0708),
("records",3,"Which club got the most yellow cards in 2007-08, 85?","Middlesbrough",["Blackburn Rovers","Bolton Wanderers","Chelsea"],"Everton got the fewest, 40.",S0708),
("managers",3,"Who did Derby appoint in November 2007 after Billy Davies left?","Paul Jewell",["Nigel Clough","Steve McClaren","Gary Megson"],"Derby still finished bottom.",S0708),
("managers",3,"Who replaced Sammy Lee as Bolton manager in October 2007?","Gary Megson",["Owen Coyle","Sam Allardyce","Phil Brown"],"Bolton stayed up.",S0708),
]

# ---------- 2009-10 season ----------
S0910 = W+"2009%E2%80%9310_Premier_League"
Q3 += [
("titles",1,"Which club won the 2009-10 Premier League?","Chelsea",["Manchester United","Arsenal","Tottenham Hotspur"],"They won it by one point.",S0910),
("clubs",2,"Which three clubs were relegated in 2009-10?","Portsmouth, Hull and Burnley",["Portsmouth, Wigan and Burnley","Hull, Wolves and Burnley","Portsmouth, Hull and West Ham"],"Portsmouth went down first.",S0910),
("clubs",2,"How many points were Portsmouth docked in 2009-10 for entering administration?","9",["3","10","15"],"They finished bottom.",S0910),
("managers",2,"Who replaced Mark Hughes as Manchester City manager in December 2009?","Roberto Mancini",["Manuel Pellegrini","Sven-Göran Eriksson","Stuart Pearce"],"City finished 5th.",S0910),
("managers",2,"Who replaced Gary Megson as Bolton manager in January 2010?","Owen Coyle",["Sam Allardyce","Phil Brown","Steve Bruce"],"Coyle left Burnley to take the job.",S0910),
("titles",2,"Where did Liverpool finish in 2009-10?","7th",["4th","5th","6th"],"They missed the Champions League for the first time since 2003-04.",S0910),
("titles",3,"Which club finished 6th in 2009-10?","Aston Villa",["Manchester City","Everton","Liverpool"],"Villa had 64 points.",S0910),
("players",3,"Which Fulham goalkeeper was Player of the Month for February 2010?","Mark Schwarzer",["David Stockdale","Edwin van der Sar","Tony Warner"],"Roy Hodgson was Manager of the Month.",S0910),
("players",3,"Which Hull midfielder was Player of the Month for November 2009?","Jimmy Bullard",["Geovanni","Stephen Hunt","George Boateng"],"Ancelotti was Manager of the Month.",S0910),
("managers",3,"Who replaced Paul Hart as Portsmouth manager in November 2009?","Avram Grant",["Tony Adams","Steve Cotterill","Harry Redknapp"],"Portsmouth were relegated.",S0910),
("records",3,"How long did Portsmouth go without a point at the start of 2009-10, a Premier League worst at the time?","7 games",["5 games","9 games","10 games"],"They finally beat Wolves 1-0 in October.",S0910),
]

# ---------- 2012-13 season ----------
S1213 = W+"2012%E2%80%9313_Premier_League"
Q3 += [
("titles",1,"Which club won the 2012-13 Premier League?","Manchester United",["Manchester City","Chelsea","Arsenal"],"It was their 13th Premier League title.",S1213),
("managers",1,"Which manager announced his retirement in May 2013 after 13 Premier League titles?","Sir Alex Ferguson",["Arsène Wenger","David Moyes","Harry Redknapp"],"His last game was a 5-5 draw at West Brom.",S1213),
("players",1,"Who won the PFA Players' Player and FWA Footballer of the Year awards in 2013?","Gareth Bale",["Robin van Persie","Luis Suárez","Juan Mata"],"He played for Tottenham.",S1213),
("goals",2,"Who was second in the 2012-13 scoring charts with 23 goals?","Luis Suárez",["Gareth Bale","Christian Benteke","Michu"],"Van Persie won the Golden Boot with 26.",S1213),
("goals",2,"How many league goals did Swansea's Michu score in 2012-13?","18",["12","15","21"],"He scored the first goal of the season.",S1213),
("clubs",2,"Which three clubs were promoted to the Premier League for 2012-13?","Reading, Southampton and West Ham",["Reading, Southampton and Swansea","Norwich, Southampton and West Ham","Reading, Hull and West Ham"],"They replaced Bolton, Blackburn and Wolves.",S1213),
("goals",2,"Luis Suárez scored a hat-trick at which ground in September 2012, his second in a row there?","Carrow Road",["Loftus Road","The Hawthorns","Craven Cottage"],"Liverpool won 5-2 at Norwich.",S1213),
("players",3,"Who kept the most clean sheets in 2012-13, with 18?","Joe Hart",["Petr Čech","Pepe Reina","David de Gea"],"He won the Golden Glove.",S1213),
("players",3,"Which Reading striker was Player of the Month for January 2013?","Adam Le Fondre",["Pavel Pogrebnyak","Jimmy Kébé","Noel Hunt"],"Brian McDermott was Manager of the Month.",S1213),
("players",3,"Which Sunderland striker was Player of the Month for September 2012?","Steven Fletcher",["Stéphane Sessègnon","Adam Johnson","Connor Wickham"],"David Moyes was Manager of the Month.",S1213),
("managers",3,"Who returned as Reading manager in March 2013, two months after Southampton sacked him?","Nigel Adkins",["Brian McDermott","Steve Coppell","Brendan Rodgers"],"Reading were still relegated.",S1213),
("moments",3,"Which club ended the 2012-13 season with the longest winless run, 16 games?","Queens Park Rangers",["Reading","Wigan Athletic","Aston Villa"],"QPR finished bottom.",S1213),
]

# ---------- 2013-14 season ----------
S1314 = W+"2013%E2%80%9314_Premier_League"
Q3 += [
("goals",1,"Who won the 2013-14 Golden Boot with 31 goals?","Luis Suárez",["Daniel Sturridge","Yaya Touré","Sergio Agüero"],"He was also Player of the Season.",S1314),
("managers",1,"Which Manchester United manager was sacked in April 2014?","David Moyes",["Louis van Gaal","Ryan Giggs","José Mourinho"],"Ryan Giggs became interim player-manager.",S1314),
("clubs",1,"Which three clubs were relegated in 2013-14?","Norwich, Fulham and Cardiff",["Norwich, Sunderland and Cardiff","Hull, Fulham and Cardiff","Norwich, Fulham and Crystal Palace"],"Cardiff finished bottom.",S1314),
("titles",2,"How many points did Manchester City finish with in 2013-14?","86",["84","89","90"],"Liverpool were two points behind.",S1314),
("goals",2,"Which Stoke goalkeeper scored after 12 seconds against Southampton in November 2013?","Asmir Begović",["Thomas Sørensen","Jack Butland","Shay Given"],"It was the fastest goal of the season.",S1314),
("goals",2,"Luis Suárez scored four in a 5-1 win over which club in December 2013?","Norwich City",["Cardiff City","Fulham","West Ham United"],"Liverpool finished second.",S1314),
("managers",2,"Who replaced André Villas-Boas as Tottenham manager in December 2013?","Tim Sherwood",["Mauricio Pochettino","Harry Redknapp","Juande Ramos"],"Spurs finished 6th.",S1314),
("managers",2,"Which Crystal Palace manager was Manager of the Season for 2013-14?","Tony Pulis",["Ian Holloway","Neil Warnock","Alan Pardew"],"Palace had just been promoted.",S1314),
("records",2,"How many times did first place change hands in 2013-14?","25",["4","12","38"],"It changed four times in 2012-13.",S1314),
("goals",3,"Samuel Eto'o scored a hat-trick for Chelsea in January 2014 against which club?","Manchester United",["Newcastle United","Fulham","Arsenal"],"Chelsea won 3-1.",S1314),
("players",3,"Which two goalkeepers kept 16 clean sheets each in 2013-14?","Petr Čech and Wojciech Szczęsny",["Joe Hart and Simon Mignolet","Tim Howard and Hugo Lloris","David de Gea and Artur Boruc"],"Tim Howard had 15.",S1314),
("players",3,"Which Sunderland striker was Player of the Month for April 2014?","Connor Wickham",["Fabio Borini","Jozy Altidore","Steven Fletcher"],"Sunderland stayed up.",S1314),
("records",3,"Which Sunderland defender got the most red cards in 2013-14, three?","Wes Brown",["John O'Shea","Lee Cattermole","Phil Bardsley"],"Pablo Zabaleta got the most yellows, 11.",S1314),
("clubs",3,"Which three clubs were promoted to the Premier League for 2013-14?","Cardiff, Hull and Crystal Palace",["Cardiff, Watford and Crystal Palace","Hull, Leicester and Crystal Palace","Cardiff, Hull and Burnley"],"Only Cardiff went straight back down.",S1314),
]

# ---------- Club nicknames and grounds (general version) ----------
# Reverse of facts already checked for the club rounds (tools/clubs/*.py, source pages read 2026-11-04):
# the club round asks "What is X's nickname?", these ask "Which club is nicknamed ...?" so every player can get them.
# (club name, nickname or None, ground or None, ground question wording, difficulty nickname, difficulty ground, page)
CLUB_FACTS = [
("Arsenal","The Gunners","Emirates Stadium","plays at the {g}",1,1,"Arsenal_F.C."),
("Aston Villa","The Villans","Villa Park","has played at {g} since 1897",1,1,"Aston_Villa_F.C."),
("Bournemouth","The Cherries","Dean Court","has played at {g} since 1910",1,2,"AFC_Bournemouth"),
("Brentford","The Bees","Griffin Park","played at {g} from 1904 until 2020",1,2,"Brentford_F.C."),
("Brighton & Hove Albion","The Seagulls","Goldstone Ground","left the {g} when it was sold in 1997",1,2,"Brighton_%26_Hove_Albion_F.C."),
("Crystal Palace","The Eagles","Selhurst Park","plays at {g}",1,1,"Crystal_Palace_F.C."),
("Everton","The Toffees","Goodison Park","played at {g} from 1892 until 2025",1,1,"Everton_F.C."),
("Fulham","The Cottagers","Craven Cottage","has played at {g} since 1896",1,1,"Fulham_F.C."),
("Leeds United",None,"Elland Road","plays at {g}",1,1,"Leeds_United_F.C."),
("Manchester City","The Citizens","Maine Road","played at {g} from 1923 to 2003",2,1,"Manchester_City_F.C."),
("Manchester United","The Red Devils",None,"",1,1,"Manchester_United_F.C."),
("Newcastle United","The Magpies","St James' Park","plays at {g}",1,1,"Newcastle_United_F.C."),
("Nottingham Forest","The Tricky Trees","City Ground","has played at the {g} since 1898",2,1,"Nottingham_Forest_F.C."),
("Sunderland","The Black Cats","Roker Park","played at {g} before moving to the Stadium of Light in 1997",1,2,"Sunderland_A.F.C."),
("Burnley","The Clarets",None,"",1,1,"Burnley_F.C."),
("Hull City","The Tigers","Boothferry Park","played at {g} until 2002",1,2,"Hull_City_A.F.C."),
("Ipswich Town","The Tractor Boys","Portman Road","plays at {g}",1,1,"Ipswich_Town_F.C."),
("Coventry City","The Sky Blues","Highfield Road","played at {g} from 1899 to 2005",1,2,"Coventry_City_F.C."),
("Norwich City","The Canaries","Carrow Road","plays at {g}",1,1,"Norwich_City_F.C."),
("Portsmouth","Pompey","Fratton Park","plays at {g}",1,1,"Portsmouth_F.C."),
("Queens Park Rangers","The Hoops","Loftus Road","plays at {g}",1,1,"Queens_Park_Rangers_F.C."),
("Sheffield United","The Blades",None,"",1,1,"Sheffield_United_F.C."),
("Southampton","The Saints","St Mary's Stadium","has played at {g} since 2001",1,1,"Southampton_F.C."),
("Stoke City","The Potters",None,"",1,1,"Stoke_City_F.C."),
("Swansea City","The Swans","Vetch Field","played at the {g} from 1912 until 2005",1,2,"Swansea_City_A.F.C."),
("Watford","The Hornets","Vicarage Road","plays at {g}",1,1,"Watford_F.C."),
("West Bromwich Albion","The Baggies","The Hawthorns","plays at {g}",1,1,"West_Bromwich_Albion_F.C."),
("Middlesbrough",None,"Riverside Stadium","has played at the {g} since 1995",None,1,"Middlesbrough_F.C."),
("Millwall","The Lions","The Den","plays at {g}",1,1,"Millwall_F.C."),
("Derby County","The Rams","Pride Park","plays at {g}",1,1,"Derby_County_F.C."),
("Charlton Athletic","The Addicks","The Valley","plays at {g}",2,1,"Charlton_Athletic_F.C."),
("Cardiff City","The Bluebirds",None,"",2,1,"Cardiff_City_F.C."),
("Bristol City","The Robins","Ashton Gate","plays at {g}",2,2,"Bristol_City_F.C."),
("Blackburn Rovers",None,"Ewood Park","plays at {g}",None,1,"Blackburn_Rovers_F.C."),
("Bolton Wanderers","The Trotters",None,"",2,1,"Bolton_Wanderers_F.C."),
("Preston North End",None,"Deepdale","plays at {g}",None,2,"Preston_North_End_F.C."),
("Birmingham City",None,"St Andrew's","plays at {g}",None,1,"Birmingham_City_F.C."),
]
def _plural(t):
    return t.replace("has played", "have played", 1) if t.startswith("has") else ("play" + t[5:] if t.startswith("plays") else t)
def _club_questions():
    import random
    rng = random.Random(2611)
    names = [c[0] for c in CLUB_FACTS]
    # already asked in the first two batches
    skip = {"The Toffees", "The Black Cats", "The Cherries", "The Potters", "The Baggies", "The Hornets",
            "Craven Cottage", "St James' Park", "Villa Park", "City Ground"}
    out = []
    for club, nick, ground, gtext, dn, dg, page in CLUB_FACTS:
        others = [n for n in names if n != club]
        if nick and nick not in skip:
            q = f"Which club is nicknamed {nick}?"
            expl = f"{club} {_plural(gtext.format(g=ground))}." if ground else f"{nick} is {club}'s nickname."
            out.append(("clubs", dn, q, club, rng.sample(others, 3), expl, W + page))
        if ground and ground not in skip:
            wording = gtext.format(g=ground)
            q = f"Which club {wording}?"
            expl = f"{club} are nicknamed {nick}." if nick else f"{ground} is {club}'s home."
            out.append(("clubs", dg, q, club, rng.sample(others, 3), expl, W + page))
    return out
Q3 += _club_questions()

# --- 2000-01, 2001-02, 2002-03, 2008-09 and 2025-26 seasons ---
S0001 = W+"2000%E2%80%9301_FA_Premier_League"
Q3 += [
("titles",1,"Who won the Premier League in 2000-01?","Manchester United",["Arsenal","Liverpool","Leeds United"],"It was United's 7th Premier League title and Ferguson's third in a row.",S0001),
("cups",1,"Which club won the FA Cup, League Cup and UEFA Cup in 2000-01?","Liverpool",["Arsenal","Chelsea","Leeds United"],"Liverpool's cup treble came in the same season they finished third.",S0001),
("clubs",2,"Which three clubs were relegated from the Premier League in 2001?","Manchester City, Coventry City and Bradford City",["Derby County, Coventry City and Bradford City","Manchester City, Everton and Bradford City","West Ham, Coventry City and Bradford City"],"Bradford finished bottom with 26 points.",S0001),
("clubs",2,"Which club finished bottom of the Premier League in 2000-01, with 26 points?","Bradford City",["Coventry City","Manchester City","Derby County"],"Bradford won just 5 of their 38 games.",S0001),
("moments",2,"Arsenal beat which club 5-3 in August 2000, the highest-scoring game of 2000-01?","Charlton Athletic",["Newcastle United","Leicester City","Southampton"],"It was one of Charlton's first games back in the top flight.",S0001),
("managers",2,"Who was the Premier League Manager of the Season for 2000-01?","George Burley",["Sir Alex Ferguson","Gérard Houllier","Peter Reid"],"Burley led newly promoted Ipswich Town to 5th.",S0001),
("goals",3,"Who scored a perfect hat-trick for Liverpool in a 4-0 win at Derby in October 2000?","Emile Heskey",["Michael Owen","Robbie Fowler","Steven Gerrard"],"A perfect hat-trick is one goal with each foot and a header.",S0001),
("goals",3,"Which Arsenal midfielder scored a hat-trick in a 5-0 win over Newcastle in December 2000?","Ray Parlour",["Robert Pires","Patrick Vieira","Freddie Ljungberg"],"Parlour was better known for his running than his goals.",S0001),
("west-ham",3,"Who took over West Ham as caretaker in May 2001 after Harry Redknapp left?","Glenn Roeder",["Trevor Brooking","Alan Pardew","Alan Curbishley"],"Roeder was then given the job permanently in June 2001.",S0001),
("clubs",3,"Which club briefly sat second in 2000-01 before finishing seventh?","Sunderland",["Ipswich Town","Charlton Athletic","Leicester City"],"Peter Reid's Sunderland finished on 57 points.",S0001),
("records",3,"Which club had the longest losing run of 2000-01, eight games?","Leicester City",["Bradford City","Coventry City","Derby County"],"Leicester still finished 13th.",S0001),
]

S0102 = W+"2001%E2%80%9302_FA_Premier_League"
Q3 += [
("titles",1,"Who won the Premier League in 2001-02?","Arsenal",["Manchester United","Liverpool","Newcastle United"],"Arsenal also won the FA Cup that season, their third double.",S0102),
("cups",2,"Arsenal won the 2001-02 league and which other trophy, completing their third double?","FA Cup",["League Cup","UEFA Cup","Champions League"],"They won the FA Cup five days before clinching the league at Old Trafford.",S0102),
("goals",1,"Who was the Premier League's top scorer in 2001-02, with 24 goals?","Thierry Henry",["Ruud van Nistelrooy","Alan Shearer","Michael Owen"],"Van Nistelrooy, Shearer and Hasselbaink were all one behind on 23.",S0102),
("players",1,"Who was the 2002 PFA Players' Player of the Year?","Ruud van Nistelrooy",["Thierry Henry","Robert Pires","Patrick Vieira"],"He scored 23 league goals in his first season at Manchester United.",S0102),
("managers",1,"Who was appointed Everton manager in March 2002, replacing Walter Smith?","David Moyes",["Sam Allardyce","Gordon Strachan","Steve McClaren"],"Moyes stayed at Everton for 11 years.",S0102),
("managers",2,"Who was appointed Middlesbrough manager in June 2001?","Steve McClaren",["Gareth Southgate","Bryan Robson","Terry Venables"],"He replaced Bryan Robson and Terry Venables.",S0102),
("clubs",2,"Which club were relegated in 2002 after losing 5-0 at Anfield on the final day?","Ipswich Town",["Derby County","Leicester City","Bolton Wanderers"],"Ipswich had finished 5th the season before.",S0102),
("records",2,"Which goalkeeper had the most clean sheets in 2001-02, with 18?","Nigel Martyn",["Shay Given","David Seaman","Fabien Barthez"],"Martyn was Leeds United's goalkeeper.",S0102),
("records",3,"How many league games in a row did Arsenal go unbeaten in 2001-02, the season's longest run?","21",["13","30","49"],"They also won their last 13 in a row.",S0102),
("clubs",3,"Which club topped the table early in 2001-02 after winning their first three games?","Bolton Wanderers",["Fulham","Blackburn Rovers","Leeds United"],"Bolton had just been promoted and stayed up in 16th.",S0102),
("players",3,"Who was the Premier League Player of the Month for December 2001 and February 2002?","Ruud van Nistelrooy",["Thierry Henry","Dennis Bergkamp","Danny Murphy"],"He won it twice in his first season in England.",S0102),
("goals",3,"Who scored a hat-trick for West Ham in the 4-4 draw at Charlton in November 2001?","Paul Kitson",["Frédéric Kanouté","Paolo Di Canio","Jermain Defoe"],"It was one of seven hat-tricks in 2001-02.",S0102),
]

S0203 = W+"2002%E2%80%9303_FA_Premier_League"
Q3 += [
("titles",1,"Who won the Premier League in 2002-03?","Manchester United",["Arsenal","Newcastle United","Chelsea"],"United overhauled an eight-point Arsenal lead from March.",S0203),
("west-ham",1,"Which club were relegated in 2003 with 42 points, along with West Brom and Sunderland?","West Ham United",["Bolton Wanderers","Leeds United","Birmingham City"],"42 points was a record total for a relegated team.",S0203),
("players",1,"Who was the 2003 PFA Players' Player of the Year?","Thierry Henry",["Ruud van Nistelrooy","Paul Scholes","Alan Shearer"],"Henry also scored the Goal of the Season.",S0203),
("clubs",2,"Which club finished bottom of the Premier League in 2002-03, with 19 points?","Sunderland",["West Bromwich Albion","West Ham United","Bolton Wanderers"],"Sunderland lost 27 of their 38 games and scored only 21 goals.",S0203),
("goals",2,"Which Southampton striker scored 23 Premier League goals in 2002-03?","James Beattie",["Marians Pahars","Kevin Phillips","Jason Euell"],"Only van Nistelrooy and Henry scored more.",S0203),
("records",2,"Which club had a 20-game winless run and a 15-game losing run in 2002-03?","Sunderland",["West Bromwich Albion","West Ham United","Bolton Wanderers"],"They were relegated with 19 points.",S0203),
("clubs",2,"Which club joined West Brom in playing in the Premier League for the first time in 2002-03?","Birmingham City",["Manchester City","Portsmouth","Wolverhampton Wanderers"],"Both clubs had been promoted from the First Division.",S0203),
("managers",2,"Who replaced David O'Leary as Leeds manager in July 2002?","Terry Venables",["Peter Reid","Steve McClaren","Graham Taylor"],"Venables left in March 2003.",S0203),
("moments",2,"Manchester United beat which club 5-3 in November 2002, one of the two highest-scoring games of 2002-03?","Newcastle United",["Arsenal","Charlton Athletic","Blackburn Rovers"],"United also won 6-2 at Newcastle later that season.",S0203),
("west-ham",2,"Arsenal's run of 14 straight league wins in 2002 ended with a 2-2 draw at which club?","West Ham United",["Leeds United","Everton","Bolton Wanderers"],"Arsenal had equalled the top-flight record for consecutive wins.",S0203),
("records",3,"Which Blackburn goalkeeper had the most clean sheets in 2002-03, with 15?","Brad Friedel",["Tim Flowers","Shay Given","Jerzy Dudek"],"Blackburn finished 6th.",S0203),
("managers",3,"Who replaced Peter Reid as Sunderland manager in October 2002?","Howard Wilkinson",["Mick McCarthy","Roy Keane","Steve Bruce"],"Wilkinson was sacked in March 2003 with Sunderland bottom.",S0203),
]

S0809 = W+"2008%E2%80%9309_Premier_League"
Q3 += [
("titles",1,"Who won the Premier League in 2008-09?","Manchester United",["Liverpool","Chelsea","Arsenal"],"It was United's third title in a row, for the second time.",S0809),
("titles",1,"Who finished runners-up to Manchester United in 2008-09?","Liverpool",["Chelsea","Arsenal","Aston Villa"],"Liverpool lost only two league games all season.",S0809),
("clubs",2,"Which three clubs were relegated from the Premier League in 2009?","Newcastle, Middlesbrough and West Brom",["Newcastle, Hull City and West Brom","Sunderland, Middlesbrough and West Brom","Newcastle, Middlesbrough and Stoke City"],"Newcastle and Middlesbrough went down on the final day.",S0809),
("managers",1,"Who replaced Luiz Felipe Scolari as Chelsea manager in February 2009?","Guus Hiddink",["Carlo Ancelotti","Avram Grant","Ray Wilkins"],"Scolari was sacked on 9 February 2009.",S0809),
("managers",2,"Who resigned as Sunderland manager in December 2008?","Roy Keane",["Steve Bruce","Ricky Sbragia","Mick McCarthy"],"Ricky Sbragia took over.",S0809),
("players",2,"Who was the Premier League Player of the Season for 2008-09?","Nemanja Vidić",["Cristiano Ronaldo","Steven Gerrard","Ryan Giggs"],"Manchester United conceded only 24 league goals.",S0809),
("players",2,"Who was the 2009 FWA Footballer of the Year?","Steven Gerrard",["Ryan Giggs","Cristiano Ronaldo","Nemanja Vidić"],"Gerrard scored 16 league goals that season.",S0809),
("goals",2,"Who scored the first goal of the 2008-09 Premier League season, for Arsenal?","Samir Nasri",["Robin van Persie","Emmanuel Adebayor","Cesc Fàbregas"],"It came against West Brom.",S0809),
("moments",2,"Manchester City beat which club 6-0 in September 2008, the biggest home win of 2008-09?","Portsmouth",["Hull City","West Brom","Middlesbrough"],"City had just been taken over by the Abu Dhabi United Group.",S0809),
("moments",3,"Arsenal drew 4-4 with which club in October 2008?","Tottenham Hotspur",["Liverpool","Chelsea","Aston Villa"],"Arsenal also drew 4-4 at Liverpool later that season.",S0809),
("records",3,"Why was there no Premier League game on New Year's Day 2009?","The FA Cup third round was that day",["A winter break","Bad weather","An England international"],"The FA Cup third round fell on 1 January.",S0809),
]

S2526 = W+"2025%E2%80%9326_Premier_League"
Q3 += [
("goals",1,"Who was the Premier League's top scorer in 2025-26, with 27 goals?","Erling Haaland",["Igor Thiago","Antoine Semenyo","Ollie Watkins"],"Brentford's Igor Thiago was second with 22.",S2526),
("west-ham",1,"Which club went down on the final day of 2025-26 with 39 points, despite a 3-0 win over Leeds?","West Ham United",["Tottenham Hotspur","Leeds United","Burnley"],"Tottenham survived on 41 points.",S2526),
("clubs",1,"Which club were the first relegated in 2025-26, on 20 April 2026?","Wolverhampton Wanderers",["Burnley","West Ham United","Sunderland"],"Wolves finished with 20 points.",S2526),
("clubs",2,"Which two promoted clubs stayed up in 2025-26?","Sunderland and Leeds United",["Burnley and Leeds United","Sunderland and Burnley","Leeds United and Ipswich Town"],"Burnley went straight back down.",S2526),
("clubs",2,"Which club played their first season at the Hill Dickinson Stadium in 2025-26?","Everton",["Liverpool","Tottenham Hotspur","Brentford"],"Everton moved from Goodison Park.",S2526),
("managers",1,"Who replaced Ruben Amorim as Manchester United manager in January 2026?","Michael Carrick",["Ole Gunnar Solskjær","Ruud van Nistelrooy","Gareth Southgate"],"Amorim was sacked on 5 January 2026.",S2526),
("managers",2,"Who did Tottenham appoint in June 2025 after sacking Ange Postecoglou?","Thomas Frank",["Roberto De Zerbi","Igor Tudor","Mauricio Pochettino"],"Frank was sacked in February 2026.",S2526),
("managers",2,"Which manager was sacked by Nottingham Forest in October 2025 after only about six weeks in charge?","Ange Postecoglou",["Nuno Espírito Santo","Sean Dyche","Vítor Pereira"],"He was appointed on 9 September and sacked on 18 October.",S2526),
("managers",3,"Who was Tottenham's manager at the end of 2025-26, appointed in March 2026?","Roberto De Zerbi",["Igor Tudor","Thomas Frank","Ange Postecoglou"],"He was Spurs' third permanent manager of the season.",S2526),
("records",2,"Which Arsenal goalkeeper had the most clean sheets in 2025-26, with 19?","David Raya",["Aaron Ramsdale","Kepa Arrizabalaga","Bernd Leno"],"Arsenal conceded only 27 league goals.",S2526),
("cups",2,"Which Premier League club beat Rayo Vallecano in the 2026 Conference League final?","Crystal Palace",["Chelsea","Aston Villa","Nottingham Forest"],"The final was on 27 May 2026.",S2526),
("moments",2,"Manchester City won 5-4 away at which club in December 2025, the highest-scoring game of 2025-26?","Fulham",["Bournemouth","Brentford","Tottenham Hotspur"],"Nine goals at Craven Cottage on 2 December.",S2526),
("records",3,"Which club had an 18-game unbeaten run in 2025-26, the longest of the season?","Bournemouth",["Arsenal","Aston Villa","Brentford"],"Bournemouth finished 6th.",S2526),
]

S1011 = W+"2010%E2%80%9311_Premier_League"
Q3 += [
("titles",1,"Who won the Premier League in 2010-11?","Manchester United",["Chelsea","Manchester City","Arsenal"],"It was United's 19th English league title.",S1011),
("west-ham",1,"Which club finished bottom of the Premier League in 2010-11?","West Ham United",["Blackpool","Birmingham City","Wolverhampton Wanderers"],"West Ham went down after a 3-2 defeat at Wigan.",S1011),
("clubs",2,"Which two clubs went down with West Ham in 2011?","Birmingham City and Blackpool",["Wolves and Blackpool","Birmingham City and Wigan","Blackburn and Blackpool"],"Both finished on 39 points; Wolves survived on 40.",S1011),
("goals",2,"Who scored five for Manchester United in a 7-1 win over Blackburn in November 2010?","Dimitar Berbatov",["Wayne Rooney","Javier Hernández","Nani"],"Berbatov also scored five against Birmingham in January 2011.",S1011),
("west-ham",2,"Who replaced Gianfranco Zola as West Ham manager in June 2010?","Avram Grant",["Sam Allardyce","Alan Curbishley","Kevin Keen"],"Grant left on the day West Ham were relegated in May 2011.",S1011),
("moments",3,"Which club came from 4-0 down to draw 4-4 with Arsenal in February 2011?","Newcastle United",["Everton","Tottenham Hotspur","Blackpool"],"It was one of three 8-goal games that season.",S1011),
("moments",3,"Chelsea won 6-0 away at which club in August 2010, the biggest away win of 2010-11?","Wigan Athletic",["West Bromwich Albion","Blackpool","Stoke City"],"Chelsea had also beaten West Brom 6-0 on the opening day.",S1011),
]
