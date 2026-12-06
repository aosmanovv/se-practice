# Check sheet formulas (as entered; LibreOffice shows them with `;` separators)

Inputs: B3 `start` (text HH:MM), B4 `durationMinutes`, B5 `roomBlocked` (validation list yes/no), B6 `now` (text HH:MM).
Bookings sheet: A id, B start, C end, D `=ROUND(TIMEVALUE(B2)*1440,0)`, E `=ROUND(TIMEVALUE(C2)*1440,0)` (rows 2-3 = B1, B2).

## B14 `startMin`

```text
=IFERROR(IF(AND(LEN(B3)=5,MID(B3,3,1)=":"),ROUND(TIMEVALUE(B3)*1440,0),"x"),"x")
```

## B15 `nowMin`

```text
=IFERROR(IF(AND(LEN(B6)=5,MID(B6,3,1)=":"),ROUND(TIMEVALUE(B6)*1440,0),"x"),"x")
```

## B16 `valid`

```text
=IF(OR(NOT(ISNUMBER(B14)),NOT(ISNUMBER(B15)),NOT(ISNUMBER(B4))),FALSE,AND(B4=INT(B4),B4>0,B14+B4<=1440))
```

## B17 `overlap`

```text
=IF(B16,SUMPRODUCT((B14<Bookings!$E$2:$E$3)*((B14+B4)>Bookings!$D$2:$D$3)),0)
```

## B10 `reasonCode`

```text
=IF(NOT(B16),"invalid_time",IF(B14<=B15,"past_time",IF(B4>120,"too_long",IF(LOWER(TRIM(B5))="yes","room_blocked",IF(B17>0,"overlap","available")))))
```

## B9 `isAvailable`

```text
=B10="available"
```

## B11 `message`

```text
=IF(B10="invalid_time","Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.",IF(B10="past_time","Choose a start time later than now ("&B6&").",IF(B10="too_long","A booking can last at most 120 minutes.",IF(B10="room_blocked","Room A-101 is blocked.",IF(B10="overlap","Overlaps the booking "&INDEX(Bookings!$B$2:$B$3,MATCH(1,INDEX((B14<Bookings!$E$2:$E$3)*((B14+B4)>Bookings!$D$2:$D$3),0),0))&"-"&INDEX(Bookings!$C$2:$C$3,MATCH(1,INDEX((B14<Bookings!$E$2:$E$3)*((B14+B4)>Bookings!$D$2:$D$3),0),0))&".","Room A-101 is available "&B3&"-"&TEXT((B14+B4)/1440,"HH:MM")&".")))))
```

