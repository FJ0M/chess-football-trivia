"""Fourth batch (2026-12-26): questions about the 2026-27 season, appended after Q3 in build_questions.py.
Entry: (category, difficulty 1-3, question, correct, [3 wrong], explanation, source_url).
The season is still being played, so every question is about something already settled (a result, a
transfer, an appointment, a monthly award) and carries a date or a match so it does not go out of date.
Facts were read on the source pages on 2026-12-26 (Wikipedia, page as of 21 December 2026), and the
headline ones (managers, big transfers, Ballon d'Or, Fleetwood v Arsenal) were cross-checked in news reports."""
W = "https://en.wikipedia.org/wiki/"
PL = W+"2026%E2%80%9327_Premier_League"
CS = W+"2026_FA_Community_Shield"
BD = W+"2026_Ballon_d%27Or"
LC = W+"2026%E2%80%9327_EFL_Cup"
CH = W+"2026%E2%80%9327_EFL_Championship"
WH = W+"2026%E2%80%9327_West_Ham_United_F.C._season"
TR = W+"List_of_English_football_transfers_summer_2026"
UCL = W+"2026%E2%80%9327_UEFA_Champions_League"

Q4 = [
# ---------- Managers ----------
("season",1,"Who replaced Pep Guardiola as Manchester City manager in June 2026?","Enzo Maresca",["Xabi Alonso","Vincent Kompany","Mikel Arteta"],"Guardiola resigned after ten years; Maresca had previously managed Chelsea.",PL),
("season",1,"Who did Liverpool appoint in June 2026 after sacking Arne Slot?","Andoni Iraola",["Xabi Alonso","Thomas Frank","Marco Silva"],"Iraola had just left Bournemouth when his contract ran out.",PL),
("season",1,"Which club appointed Xabi Alonso as head coach in July 2026?","Chelsea",["Liverpool","Tottenham Hotspur","Manchester City"],"He took over from interim boss Calum McFarlane.",PL),
("season",1,"Who became Manchester United manager in November 2026?","Mauricio Pochettino",["Thomas Tuchel","Gareth Southgate","Zinedine Zidane"],"He replaced Michael Carrick, who was sacked with United 18th.",PL),
("season",1,"Which former Chelsea midfielder managed Coventry City in their first Premier League season for 25 years?","Frank Lampard",["John Terry","Steven Gerrard","Wayne Rooney"],"Coventry had been out of the top flight since 2001.",PL),
("season",2,"Which manager did Manchester United sack on 12 November 2026?","Michael Carrick",["Ruben Amorim","Erik ten Hag","Ole Gunnar Solskjær"],"United were 18th at the time. Mauricio Pochettino replaced him.",PL),
("season",2,"Mauricio Pochettino left which job to become Manchester United manager in November 2026?","USA national team coach",["Tottenham Hotspur manager","Chelsea manager","Paris Saint-Germain manager"],"He had led the USA at their home World Cup in the summer.",PL),
("season",2,"Who replaced Eddie Howe as Newcastle head coach in August 2026?","Matthias Jaissle",["Oliver Glasner","Marco Rose","Thomas Frank"],"Howe resigned on 30 July 2026, three weeks before the season began.",PL),
("season",2,"Which German replaced Andoni Iraola as Bournemouth manager in June 2026?","Marco Rose",["Matthias Jaissle","Daniel Farke","Fabian Hürzeler"],"Iraola left for Liverpool.",PL),
("season",2,"Oliver Glasner left Crystal Palace in 2026 and took over which club in July?","Nottingham Forest",["Newcastle United","Tottenham Hotspur","Everton"],"Forest had sacked Vítor Pereira four days earlier.",PL),
("season",2,"Which former Real Madrid defender became Fulham manager in July 2026?","Álvaro Arbeloa",["Raúl Albiol","Sergio Ramos","Xabi Alonso"],"He replaced Marco Silva, whose contract had ended.",PL),
("season",2,"Who replaced Pierre Sage as Crystal Palace manager in November 2026?","Thomas Frank",["Oliver Glasner","Roy Hodgson","Gary O'Neil"],"Palace were bottom of the table when Sage was sacked.",PL),
("season",2,"Who became Ipswich Town manager in June 2026 after Kieran McKenna resigned?","Gary O'Neil",["Frank Lampard","Scott Parker","Steve Cooper"],"O'Neil was sacked on 20 December 2026 with Ipswich 19th.",PL),
("season",2,"Which Brighton manager was Premier League Manager of the Month for September 2026?","Fabian Hürzeler",["Roberto De Zerbi","Daniel Farke","Andoni Iraola"],"His midfielder Pascal Groß was Player of the Month.",PL),
("season",2,"Which Tottenham manager was Premier League Manager of the Month for October 2026?","Roberto De Zerbi",["Thomas Frank","Ange Postecoglou","Enzo Maresca"],"He had managed Brighton from 2022 to 2024.",PL),
("season",3,"Which manager did Nottingham Forest sack in July 2026 before appointing Oliver Glasner?","Vítor Pereira",["Nuno Espírito Santo","Ange Postecoglou","Sean Dyche"],"Pereira was sacked on 2 July 2026.",PL),
("season",3,"Who did Crystal Palace appoint in June 2026 to replace Oliver Glasner?","Pierre Sage",["Thomas Frank","Marco Rose","Álvaro Arbeloa"],"Sage was sacked in November with Palace bottom.",PL),
("season",3,"Where were Manchester United in the table when Michael Carrick was sacked in November 2026?","18th",["12th","15th","20th"],"Mauricio Pochettino was appointed six days later.",PL),
("season",3,"Which Hull City manager was the first Premier League Manager of the Month of 2026-27?","Sergej Jakirović",["Daniel Farke","Frank Lampard","Fabian Hürzeler"],"He won the award for August 2026.",PL),
("season",3,"Which Leeds manager was Premier League Manager of the Month for November 2026?","Daniel Farke",["Sergej Jakirović","Marco Rose","Keith Andrews"],"Florian Wirtz was Player of the Month.",PL),
("season",3,"Who was Chelsea's interim head coach before Xabi Alonso took over in July 2026?","Calum McFarlane",["Enzo Maresca","Frank Lampard","Bruno Saltor"],"His interim spell ended when Alonso arrived on 1 July.",PL),

# ---------- Transfers ----------
("season",1,"Which club signed Enzo Fernández from Chelsea on deadline day in September 2026?","Manchester City",["Real Madrid","Arsenal","Liverpool"],"The reported fee of £125m equalled the British transfer record.",TR),
("season",1,"Chelsea signed which Aston Villa forward for a reported £117m in July 2026?","Morgan Rogers",["Ollie Watkins","Jacob Ramsey","Leon Bailey"],"Rogers had scored in the 2026 Europa League final.",TR),
("season",1,"Which club signed Newcastle captain Bruno Guimarães in August 2026?","Arsenal",["Manchester City","Real Madrid","Liverpool"],"The reported fee was £75m.",TR),
("season",1,"Which club did Rodri join from Manchester City in August 2026?","Barcelona",["Real Madrid","Atlético Madrid","Bayern Munich"],"He had won the Ballon d'Or in 2024.",TR),
("season",2,"Which club signed Elliot Anderson from Nottingham Forest in July 2026?","Manchester City",["Manchester United","Arsenal","Newcastle United"],"The reported fee was £116m.",TR),
("season",2,"Liverpool signed which Paris Saint-Germain winger on 31 August 2026?","Bradley Barcola",["Ousmane Dembélé","Désiré Doué","Khvicha Kvaratskhelia"],"The reported fee was £106m.",TR),
("season",2,"Which club signed Sandro Tonali from Newcastle in July 2026?","Tottenham Hotspur",["Juventus","Arsenal","AC Milan"],"The reported fee was £92.5m.",TR),
("season",2,"Which Spanish club signed Anthony Gordon from Newcastle in July 2026?","Barcelona",["Real Madrid","Atlético Madrid","Sevilla"],"The reported fee was £69.3m.",TR),
("season",2,"Which Saudi club signed Ollie Watkins from Aston Villa in August 2026?","Al-Hilal",["Al Nassr","Al-Ittihad","Al-Ahli"],"He signed a three-year contract.",TR),
("season",2,"Arsenal signed which Aston Villa and England defender in August 2026?","Ezri Konsa",["Tyrone Mings","Matty Cash","Marc Guéhi"],"The reported fee was £51m.",TR),
("season",2,"Which club signed Marc Cucurella from Chelsea in June 2026?","Real Madrid",["Barcelona","Atlético Madrid","Bayern Munich"],"The reported fee was £47.5m.",TR),
("season",2,"Which club bought Carlos Baleba from Brighton in August 2026?","Manchester United",["Manchester City","Liverpool","Chelsea"],"The reported fee was £65m.",TR),
("season",2,"Nicolas Jackson left Chelsea for which club in August 2026?","Aston Villa",["Newcastle United","Bayern Munich","Tottenham Hotspur"],"He scored a hat-trick for Villa at Coventry in December.",TR),
("season",2,"Which Manchester City winger, known as Savinho, joined Tottenham in August 2026?","Sávio",["Jérémy Doku","Oscar Bobb","Jack Grealish"],"The reported fee was £75m.",TR),
("season",3,"Which club did Iliman Ndiaye join from Everton on deadline day in 2026?","Manchester City",["Liverpool","Arsenal","Tottenham Hotspur"],"City also signed Enzo Fernández that day.",TR),
("season",3,"Which goalkeeper did Leeds United sign from Manchester City in August 2026?","James Trafford",["Ederson","Stefan Ortega","Aaron Ramsdale"],"The reported fee was £45m.",TR),
("season",3,"Liam Delap joined which club from Chelsea in August 2026?","Nottingham Forest",["Ipswich Town","Everton","Aston Villa"],"The reported fee was £45m.",TR),
("season",3,"Which Aston Villa midfielder joined Manchester United in July 2026?","Youri Tielemans",["John McGinn","Boubacar Kamara","Amadou Onana"],"He had scored in the 2026 Europa League final.",TR),
("season",3,"Which club did Cristian Romero join from Tottenham in August 2026?","Atlético Madrid",["Real Madrid","Inter Milan","Juventus"],"The reported fee was £34.2m.",TR),
("season",3,"Curtis Jones left Liverpool for which club in August 2026?","Inter Milan",["Napoli","AC Milan","Juventus"],"He had come through Liverpool's academy.",TR),
("season",3,"Which Brighton defender joined Tottenham in June 2026?","Jan Paul van Hecke",["Lewis Dunk","Igor Julio","Joël Veltman"],"The reported fee was £52m.",TR),
("season",3,"Arsenal signed Christos Tzolis in July 2026 from which club?","Club Brugge",["Fortuna Düsseldorf","PAOK","Norwich City"],"He set up two goals in the 2026 Community Shield.",TR),
("season",3,"Which Lyon winger joined Sunderland on deadline day in 2026?","Malick Fofana",["Rayan Cherki","Ernest Nuamah","Saïd Benrahma"],"The reported fee was £30m.",TR),
("season",3,"Which Saudi club signed Tijjani Reijnders from Manchester City in August 2026?","Al-Qadsiah",["Al-Hilal","Al Nassr","Al-Ittihad"],"He had joined City only a year earlier.",TR),
("season",3,"Maxence Lacroix moved from Crystal Palace to which club in July 2026?","Chelsea",["Arsenal","Tottenham Hotspur","Newcastle United"],"The reported fee was £52m.",TR),
("season",3,"Which club did Rasmus Højlund join permanently from Manchester United in June 2026?","Napoli",["Atalanta","Juventus","AC Milan"],"He had spent 2025-26 on loan there.",TR),
("season",3,"Which Chelsea midfielder joined Manchester United in July 2026?","Andrey Santos",["Moisés Caicedo","Roméo Lavia","Kiernan Dewsbury-Hall"],"The reported fee was £48m.",TR),
("season",3,"Fulham signed which striker from Real Madrid in August 2026?","Gonzalo García",["Endrick","Joselu","Brahim Díaz"],"The reported fee was £34m.",TR),

# ---------- Ballon d'Or ----------
("season",1,"Who won the 2026 Ballon d'Or?","Harry Kane",["Kylian Mbappé","Lamine Yamal","Rodri"],"He was the first English winner for 25 years.",BD),
("season",1,"Harry Kane won the 2026 Ballon d'Or while playing for which club?","Bayern Munich",["Tottenham Hotspur","Real Madrid","Manchester City"],"He won the Bundesliga with Bayern in 2025-26.",BD),
("season",2,"In which city was the 2026 Ballon d'Or ceremony held, the first outside France or Switzerland?","London",["Madrid","Munich","New York"],"It took place at the London Palladium on 26 October 2026.",BD),
("season",2,"Harry Kane was the first Englishman to win the Ballon d'Or since who, in 2001?","Michael Owen",["David Beckham","Alan Shearer","Paul Scholes"],"Kane was the fifth English winner.",BD),
("season",2,"Who finished second to Harry Kane in the 2026 Ballon d'Or?","Kylian Mbappé",["Lamine Yamal","Rodri","Lionel Messi"],"Lamine Yamal was third.",BD),
("season",2,"Who won the 2026 women's Ballon d'Or?","Alexia Putellas",["Aitana Bonmatí","Ewa Pajor","Khadija Shaw"],"It was her third win, after helping Barcelona win a quadruple.",BD),
("season",3,"How many goals did Harry Kane score for club and country in 2025-26, the season that won him the Ballon d'Or?","73",["55","61","82"],"He won the Bundesliga with Bayern Munich.",BD),
("season",3,"Which Spain goalkeeper won the 2026 Yashin Trophy?","Unai Simón",["David Raya","David de Gea","Joan García"],"It was his first Yashin Trophy.",BD),
("season",3,"Who won the Kopa Trophy, for the best young player, for a third time in 2026?","Lamine Yamal",["Pau Cubarsí","Jude Bellingham","Désiré Doué"],"He was also third in the Ballon d'Or vote.",BD),

# ---------- Community Shield ----------
("season",1,"Who won the 2026 Community Shield?","Arsenal",["Manchester City","Liverpool","Crystal Palace"],"They beat FA Cup winners Manchester City 3-0.",CS),
("season",2,"Where was the 2026 Community Shield played?","Millennium Stadium, Cardiff",["Wembley Stadium","Villa Park","Old Trafford"],"Wembley was booked for a concert by The Weeknd.",CS),
("season",2,"What was the score in the 2026 Community Shield between Arsenal and Manchester City?","Arsenal 3-0 Man City",["Arsenal 2-1 Man City","Man City 2-0 Arsenal","1-1, Arsenal won on penalties"],"Calafiori, Havertz and Ødegaard scored.",CS),
("season",3,"Who scored after 23 seconds of the 2026 Community Shield, the fastest goal in its history?","Riccardo Calafiori",["Kai Havertz","Martin Ødegaard","Bukayo Saka"],"Myles Lewis-Skelly made the pass.",CS),
("season",3,"How many Community Shields had Arsenal won after beating Manchester City in 2026?","18",["14","16","21"],"One of the 18 was shared.",CS),

# ---------- The league ----------
("season",1,"Which three clubs were promoted to the Premier League for 2026-27?","Coventry, Ipswich and Hull",["Coventry, Middlesbrough and Hull","Ipswich, Sheffield United and Coventry","Leicester, Southampton and Hull"],"They replaced West Ham, Burnley and Wolves.",PL),
("season",2,"Coventry City's return to the Premier League in 2026 ended an absence of how many years?","25",["9","18","30"],"It was the longest gap before a return in the Premier League era.",PL),
("season",2,"Why did the 2026-27 Premier League start later than usual, on 21 August?","The 2026 World Cup",["Building work at Wembley","A players' strike","A new TV deal"],"The opening fixtures were pushed back a week.",PL),
("season",2,"From 2026-27, which kind of sponsor was banned from the front of Premier League shirts?","Gambling companies",["Airlines","Car makers","Energy drinks"],"Betting firms can still go on sleeves and training kit.",PL),
("season",3,"Which ground had its capacity cut for 2026-27 while its North Stand is rebuilt?","Villa Park",["Anfield","Elland Road","Stamford Bridge"],"Its capacity was 36,887 for the season.",PL),
("season",3,"Which club had the smallest ground in the 2026-27 Premier League?","Bournemouth",["Brentford","Crystal Palace","Hull City"],"Dean Court held 12,357 while it was redeveloped.",PL),
("season",3,"How many international breaks did the 2026-27 Premier League season have, one fewer than before?","Four",["Three","Five","Six"],"It included a three-week break in late September and early October.",PL),

# ---------- Results ----------
("season",1,"Which Manchester United captain scored a hat-trick against Ipswich in August 2026?","Bruno Fernandes",["Bryan Mbeumo","Matheus Cunha","Mason Mount"],"United won 5-2 at Old Trafford on 30 August.",PL),
("season",2,"Aston Villa won 6-0 away at which club on 13 December 2026?","Coventry City",["Ipswich Town","Hull City","Sunderland"],"Nicolas Jackson scored a hat-trick.",PL),
("season",2,"Brighton beat which club 5-0 at the Amex on 18 October 2026?","Crystal Palace",["Ipswich Town","Coventry City","Fulham"],"It was the biggest home win of the season's first half.",PL),
("season",2,"Brighton beat the defending champions 3-0 at the Amex in 2026-27. Who were they?","Arsenal",["Manchester City","Liverpool","Chelsea"],"Arsenal had won the 2025-26 title.",PL),
("season",2,"Manchester United drew 4-4 with which club at Old Trafford on 8 November 2026?","Aston Villa",["Chelsea","Newcastle United","Tottenham Hotspur"],"Carrick was sacked four days later.",PL),
("season",2,"What was the score in the Manchester derby at Old Trafford on 13 September 2026?","Man City won 1-0",["2-2","Man United won 2-1","Man City won 3-0"],"74,161 watched, the biggest crowd of the season's first half.",PL),
("season",3,"Who scored a hat-trick for Aston Villa in their 6-0 win at Coventry in December 2026?","Nicolas Jackson",["Ollie Watkins","Jhon Durán","Leon Bailey"],"Jackson had joined from Chelsea in August.",PL),
("season",3,"Which Sunderland striker scored a hat-trick but still lost 5-3 at Manchester City in September 2026?","Brian Brobbey",["Wilson Isidor","Eliezer Mayenda","Marc Guiu"],"It was the highest-scoring game of the season's first half, with Man United 4-4 Aston Villa.",PL),
("season",3,"By what score did Liverpool beat Manchester United at Anfield in 2026-27?","4-0",["2-1","3-0","2-0"],"United were winless in 11 games at one stage.",PL),
("season",3,"Brentford won 4-0 away at which club in 2026-27?","Manchester United",["Chelsea","Tottenham Hotspur","Crystal Palace"],"They also beat Everton 4-0 at home.",PL),
("season",3,"Leeds United won 4-1 away at which club in 2026-27?","Chelsea",["Tottenham Hotspur","Manchester City","Liverpool"],"Leeds also beat Newcastle 4-1 at Elland Road.",PL),
("season",3,"Which newly promoted club beat Newcastle 4-1 at home in 2026-27?","Coventry City",["Hull City","Ipswich Town","Sunderland"],"Newcastle had lost Eddie Howe in the summer.",PL),

# ---------- Monthly awards ----------
("season",2,"Which Chelsea forward was Premier League Player of the Month for August 2026?","João Pedro",["Cole Palmer","Liam Delap","Pedro Neto"],"He joined Chelsea from Brighton in 2025.",PL),
("season",2,"Who was Premier League Player of the Month for November 2026?","Florian Wirtz",["Alexander Isak","Cody Gakpo","Mohamed Salah"],"Liverpool goalkeeper Alisson won Save of the Month too.",PL),
("season",3,"Which Brighton midfielder was Premier League Player of the Month for September 2026?","Pascal Groß",["Kaoru Mitoma","Yasin Ayari","Jack Hinshelwood"],"He had rejoined Brighton from Borussia Dortmund.",PL),
("season",3,"Which Brighton captain won Goal of the Month for September 2026?","Lewis Dunk",["Pascal Groß","Danny Welbeck","Jan Paul van Hecke"],"Brighton then won it again in October and November.",PL),
("season",3,"Which Brighton player won Goal of the Month for both October and November 2026?","Diego Gómez",["Kaoru Mitoma","Georginio Rutter","Pascal Groß"],"It was Brighton's third Goal of the Month in a row.",PL),
("season",3,"Which Aston Villa striker was Premier League Player of the Month for October 2026?","Nicolas Jackson",["Ollie Watkins","Donyell Malen","Morgan Rogers"],"Roberto De Zerbi was Manager of the Month.",PL),
("season",3,"Which Newcastle winger won Goal of the Month for August 2026?","Anthony Elanga",["Harvey Barnes","Jacob Murphy","Anthony Gordon"],"Elanga had joined Newcastle from Nottingham Forest in 2025.",PL),

# ---------- League Cup ----------
("season",1,"Which League Two club knocked Arsenal out of the League Cup in October 2026?","Fleetwood Town",["Bradford City","Barnsley","Wrexham"],"It finished 1-1 and Fleetwood won the shoot-out.",LC),
("season",2,"Liverpool knocked which club out of the League Cup on penalties in October 2026?","Chelsea",["Everton","Arsenal","Newcastle United"],"It finished 1-1, then 6-5 on penalties.",LC),
("season",2,"Liverpool were drawn against which club in the 2026-27 League Cup semi-finals?","Crystal Palace",["Everton","Manchester City","Bournemouth"],"The other semi-final is Everton v Manchester City.",LC),
("season",3,"By what score did Fleetwood Town beat Arsenal on penalties in October 2026?","5-3",["4-2","6-5","3-1"],"It was Fleetwood's first ever League Cup quarter-final.",LC),
("season",3,"Who knocked Fleetwood Town out in the 2026-27 League Cup quarter-finals?","Everton",["Manchester City","Liverpool","Crystal Palace"],"Everton won 4-0 at Highbury Stadium.",LC),
("season",3,"Which Everton striker scored a League Cup hat-trick at Preston in August 2026?","Thierno Barry",["Beto","Dominic Calvert-Lewin","Iliman Ndiaye"],"Everton won 4-0.",LC),
("season",3,"Manchester City beat which League One club 5-0 in the 2026-27 League Cup quarter-finals?","Bradford City",["Peterborough United","Barnsley","Bolton Wanderers"],"Five different players scored.",LC),

# ---------- Championship and Europe ----------
("season",2,"Which club, Premier League champions in 2016, were relegated to League One in 2026?","Leicester City",["Blackburn Rovers","Sheffield Wednesday","Oxford United"],"Oxford and Sheffield Wednesday went down with them.",CH),
("season",2,"Which three clubs were promoted from League One to the Championship for 2026-27?","Lincoln, Cardiff and Bolton",["Lincoln, Wigan and Bolton","Cardiff, Barnsley and Stockport","Bolton, Wrexham and Lincoln"],"They replaced Oxford, Leicester and Sheffield Wednesday.",CH),
("season",3,"What changed about the Championship play-offs from 2026-27?","They grew from four teams to six",["The final became two legs","They were scrapped","The final moved to Old Trafford"],"Places 3rd to 8th now go into the play-offs.",CH),
("season",2,"Which stadium will host the 2027 Champions League final?","Metropolitano Stadium, Madrid",["Wembley Stadium","Allianz Arena","San Siro"],"It also hosted the 2019 final.",UCL),

# ---------- West Ham in the Championship ----------
("west-ham",1,"Which club did West Ham sell Mateus Fernandes to for a reported £85m in July 2026?","Tottenham Hotspur",["Arsenal","Chelsea","Manchester United"],"He had joined West Ham from Southampton in 2025.",TR),
("west-ham",1,"West Ham beat which club 6-0 at the London Stadium on 11 September 2026?","Wrexham",["Derby County","Millwall","Charlton Athletic"],"It took them top of the Championship.",WH),
("west-ham",2,"West Ham's 2026-27 Championship season was their first in that division since which season?","2011-12",["2003-04","2012-13","2005-06"],"They won the play-off final at the end of 2011-12.",WH),
("west-ham",2,"Which club did West Ham play on the opening day of 2026-27, drawing 2-2?","Burnley",["Wolverhampton Wanderers","Sheffield United","Derby County"],"Burnley had been relegated with West Ham.",WH),
("west-ham",2,"Which London club won 2-1 at the London Stadium in West Ham's first home league game of 2026-27?","Charlton Athletic",["Millwall","Queens Park Rangers","Watford"],"It was the clubs' first league meeting since February 2007.",WH),
("west-ham",2,"Which club knocked West Ham out of the League Cup in September 2026?","Fulham",["Southampton","Portsmouth","Crystal Palace"],"Fulham won 3-2 at the London Stadium.",WH),
("west-ham",2,"Who became West Ham chairman on 11 December 2026?","Daniel Křetínský",["David Sullivan","Karren Brady","Vanessa Gold"],"He took over from Vanessa Gold.",WH),
("west-ham",2,"West Ham beat which fellow relegated club 4-2 in August 2026, ending their unbeaten start?","Wolverhampton Wanderers",["Burnley","Leicester City","Sheffield United"],"Divine Mukasa scored twice.",WH),
("west-ham",2,"Which West Ham winger joined Al-Hilal for a reported £55m in July 2026?","Crysencio Summerville",["Jarrod Bowen","Mohammed Kudus","Luis Guilherme"],"West Ham sold several players after relegation.",TR),
("west-ham",2,"El Hadji Malick Diouf left West Ham for which club in August 2026?","Brentford",["Fulham","Crystal Palace","Everton"],"The reported fee was £35m.",TR),
("west-ham",2,"West Ham signed Arne Engels in summer 2026 from which club?","Celtic",["Augsburg","Club Brugge","Rangers"],"The Belgian can play in midfield or at right-back.",WH),
("west-ham",3,"Where were West Ham in the Championship when Nuno Espírito Santo was sacked on 3 November 2026?","8th",["2nd","12th","15th"],"Scott Parker was appointed the next day.",WH),
("west-ham",3,"Why was West Ham's 6-0 win over Wrexham in September 2026 a club first?","Six different players scored",["Six headed goals","Six goals before half-time","Six academy players started"],"It was also their biggest league win since April 2012.",WH),
("west-ham",3,"Which Charlton captain scored an overhead kick at the London Stadium in August 2026?","Lloyd Jones",["Conor Coventry","Tyreece Campbell","Greg Docherty"],"Charlton won 2-1.",WH),
("west-ham",3,"Who hit the post with a 93rd-minute penalty in West Ham's 2-1 home defeat by Charlton in August 2026?","Taty Castellanos",["Jarrod Bowen","Joël Piroe","Konstantinos Mavropanos"],"Former Hammer Conor Coventry had handled in the box.",WH),
("west-ham",3,"Who headed in his first West Ham goal at Burnley on the opening day of 2026-27?","Max Kilman",["Konstantinos Mavropanos","Jarrod Bowen","Morato"],"Manor Solomon also scored on his debut.",WH),
("west-ham",3,"Before the League Cup tie with Fulham in September 2026, West Ham paid tribute to which former goalkeeper?","Luděk Mikloško",["Phil Parkes","Shaka Hislop","Robert Green"],"Mikloško had died after an illness.",WH),
("west-ham",3,"West Ham's 2-2 draw at Millwall in September 2026 was the clubs' which competitive meeting?","100th",["50th","75th","150th"],"West Ham came from 2-0 down.",WH),
("west-ham",3,"In September 2026 West Ham won 3-2 at which club, their first ever win at its current stadium?","Bolton Wanderers",["Derby County","Watford","Middlesbrough"],"Their last league win at Bolton had come at Burnden Park in 1995.",WH),
("west-ham",3,"Which 19-year-old scored twice as West Ham won 4-1 at Southampton in the League Cup in August 2026?","Josh Ajala",["Divine Mukasa","Lewis Orford","Ezra Mayers"],"They were his first senior goals.",WH),
("west-ham",3,"Who scored twice, including a 25-yard strike, as West Ham beat Wolves 4-2 in August 2026?","Divine Mukasa",["Jarrod Bowen","Mohamadou Kanté","Joël Piroe"],"It was West Ham's first league win of the season.",WH),
("west-ham",3,"West Ham won 6-0 away at which club on 14 October 2026?","Lincoln City",["Bolton Wanderers","Wrexham","Cardiff City"],"Lincoln had just been promoted from League One.",WH),
("west-ham",3,"Which Cardiff player scored a hat-trick in a 3-3 draw with West Ham in November 2026?","Jack Moylan",["Yousef Salech","Callum Robinson","Rubin Colwill"],"The game was played on 4 November 2026.",CH),
("west-ham",3,"Adama Boiro joined West Ham on loan on deadline day 2026 from which club?","Athletic Bilbao",["Real Sociedad","Osasuna","Villarreal"],"The Spaniard plays at left-back.",WH),
("west-ham",3,"James Ward-Prowse rejoined which former club permanently in summer 2026?","Southampton",["Nottingham Forest","Celtic","Leicester City"],"He had been at Southampton from the age of eight.",WH),
]
