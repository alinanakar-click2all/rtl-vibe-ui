# Independent .NET oracle for all supported civil days, emitted as year origins and lengths.
$calendar = [System.Globalization.PersianCalendar]::new()
$years = foreach ($year in 1390..1420) {
 $start = $calendar.ToDateTime($year,1,1,0,0,0,0)
 [pscustomobject]@{
  year=$year
  iso=$start.ToString('yyyy-MM-dd',[cultureinfo]::InvariantCulture)
  leap=$calendar.IsLeapYear($year)
  months=@(1..12 | ForEach-Object {$calendar.GetDaysInMonth($year,$_ )})
 }
}
$years | ConvertTo-Json -Depth 3 | Set-Content -LiteralPath (Join-Path $PSScriptRoot '../docs/calendar-review/dotnet.json') -Encoding utf8
