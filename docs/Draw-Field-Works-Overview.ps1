param([string]$OutputFile = (Join-Path $PSScriptRoot 'Field-Works-Overview.png'))
Add-Type -AssemblyName System.Drawing
$bitmap = [System.Drawing.Bitmap]::new(1800, 1200)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
function Get-DiagramColor([string]$hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function Draw-Box($x,$y,$w,$h,$radius,$color,$border='') {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $d = $radius * 2
    $path.AddArc($x,$y,$d,$d,180,90)
    $path.AddArc(($x+$w-$d),$y,$d,$d,270,90)
    $path.AddArc(($x+$w-$d),($y+$h-$d),$d,$d,0,90)
    $path.AddArc($x,($y+$h-$d),$d,$d,90,90)
    $path.CloseFigure()
    $brush = [System.Drawing.SolidBrush]::new((Get-DiagramColor $color))
    $graphics.FillPath($brush,$path)
    if ($border) {
        $pen = [System.Drawing.Pen]::new((Get-DiagramColor $border),2)
        $graphics.DrawPath($pen,$path); $pen.Dispose()
    }
    $brush.Dispose(); $path.Dispose()
}
function Draw-Label($text,$x,$y,$size,$color,$bold=$false) {
    $fontStyle = [System.Drawing.FontStyle]::Regular
    if ($bold) { $fontStyle = [System.Drawing.FontStyle]::Bold }
    $font = [System.Drawing.Font]::new('Segoe UI',$size,$fontStyle,[System.Drawing.GraphicsUnit]::Pixel)
    $brush = [System.Drawing.SolidBrush]::new((Get-DiagramColor $color))
    $graphics.DrawString($text,$font,$brush,[single]$x,[single]$y)
    $brush.Dispose(); $font.Dispose()
}
function Draw-Line($x1,$y1,$x2,$y2,$color,$width=3) {
    $pen = [System.Drawing.Pen]::new((Get-DiagramColor $color),$width)
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
    $graphics.DrawLine($pen,[single]$x1,[single]$y1,[single]$x2,[single]$y2)
    $pen.Dispose()
}
function Draw-Ring($x,$y,$w,$h,$color) {
    $pen = [System.Drawing.Pen]::new((Get-DiagramColor $color),3)
    $graphics.DrawEllipse($pen,[single]$x,[single]$y,[single]$w,[single]$h)
    $pen.Dispose()
}
function Draw-Arrow($x1,$y1,$x2,$y2,$color) {
    Draw-Line $x1 $y1 $x2 $y2 $color 4
    $angle = [Math]::Atan2(($y2-$y1),($x2-$x1))
    foreach ($offset in @(-0.55,0.55)) {
        $a = $angle + $offset
        Draw-Line $x2 $y2 ($x2-15*[Math]::Cos($a)) ($y2-15*[Math]::Sin($a)) $color 4
    }
}
function Draw-Symbol($kind,$x,$y,$color) {
    $state = $graphics.Save()
    $graphics.TranslateTransform([single]$x,[single]$y)
    switch ($kind) {
        'phone' {
            Draw-Box 8 1 31 48 6 '#FFFFFF' $color
            Draw-Line 14 9 33 9 $color 2
            Draw-Line 19 42 28 42 $color 2
            Draw-Ring 16 15 15 15 $color
        }
        'browser' {
            Draw-Box 1 5 48 37 5 '#FFFFFF' $color
            Draw-Line 2 15 48 15 $color 2
            Draw-Line 10 10 12 10 $color 3
            Draw-Line 18 10 20 10 $color 3
            Draw-Line 12 25 37 25 $color 3
            Draw-Line 12 32 29 32 $color 3
        }
        'data' {
            Draw-Box 2 7 44 36 4 '#FFFFFF' $color
            foreach ($yy in @(18,28,36)) { Draw-Line 4 $yy 44 $yy $color 2 }
            Draw-Line 17 9 17 41 $color 2
        }
        'branch' {
            Draw-Line 12 10 12 40 $color 3
            Draw-Line 12 30 36 17 $color 3
            Draw-Ring 7 1 10 10 $color
            Draw-Ring 7 39 10 10 $color
            Draw-Ring 32 8 10 10 $color
        }
        'workflow' {
            Draw-Box 2 2 17 17 4 '#FFFFFF' $color
            Draw-Box 30 29 17 17 4 '#FFFFFF' $color
            Draw-Line 19 10 38 10 $color 3
            Draw-Line 38 10 38 28 $color 3
            Draw-Arrow 9 20 9 37 $color
        }
        'globe' {
            Draw-Ring 1 1 46 46 $color
            Draw-Ring 13 1 22 46 $color
            Draw-Line 2 24 46 24 $color 2
            Draw-Line 6 13 42 13 $color 2
            Draw-Line 6 35 42 35 $color 2
        }
    }
    $graphics.Restore($state)
}
function Draw-Card($x,$y,$number,$symbol,$title,$lines,$accent) {
    Draw-Box $x $y 480 315 20 '#FFFFFF' '#D9E2DC'
    Draw-Box ($x+24) ($y+22) 64 64 15 '#EAF2EC'
    Draw-Symbol $symbol ($x+32) ($y+30) $accent
    Draw-Label $number ($x+392) ($y+29) 19 '#61716B' $true
    Draw-Label $title ($x+24) ($y+96) 29 '#172C25' $true
    $yy = $y + 148
    foreach ($line in $lines) {
        Draw-Box ($x+25) ($yy+9) 7 7 3 $accent
        Draw-Label $line ($x+43) $yy 21 '#34463E'
        $yy += 34
    }
}

function Draw-WorkerScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#E3F0E8'
    Draw-Box 0 140 426 40 12 '#C2CEBE'
    # Site equipment and road cones.
    Draw-Line 319 29 319 143 '#567268' 7
    Draw-Box 298 23 42 26 5 '#45685B'
    Draw-Box 303 28 32 15 3 '#B5D4C4'
    Draw-Line 260 90 398 90 '#96ADA0' 5
    Draw-Line 270 105 405 105 '#96ADA0' 4
    foreach ($cx in @(271,365)) {
        Draw-Line $cx 138 ($cx+8) 115 '#EF8B25' 10
        Draw-Line ($cx-7) 142 ($cx+12) 142 '#A45620' 5
        Draw-Line ($cx+3) 128 ($cx+9) 128 '#FFFFFF' 4
    }
    # Worker in a safety vest holding a phone toward the site.
    Draw-Line 83 131 76 172 '#314C42' 17
    Draw-Line 111 131 119 172 '#314C42' 17
    Draw-Box 66 68 59 73 13 '#385B4E'
    Draw-Box 70 72 50 64 9 '#F39B2D'
    Draw-Line 82 78 82 130 '#FFF0B1' 5
    Draw-Line 109 78 109 130 '#FFF0B1' 5
    Draw-Line 73 117 117 117 '#FFF0B1' 5
    Draw-Box 77 26 38 43 18 '#BA7954'
    Draw-Box 72 18 48 26 12 '#FFE500'
    Draw-Line 69 42 123 42 '#D2AD00' 5
    Draw-Line 120 79 147 100 '#385B4E' 15
    Draw-Line 147 100 169 80 '#BA7954' 12
    Draw-Box 164 53 20 35 4 '#243B32'
    Draw-Box 167 57 14 25 3 '#9FD5C0'
    Draw-Ring 170 60 7 7 '#246747'
    Draw-Ring 192 46 12 12 '#246747'
    Draw-Label 'GPS' 207 43 14 '#246747' $true
    Draw-Label 'WORK SITE' 232 151 15 '#3E584A' $true
    $graphics.Restore($state)
}
function Draw-UploadScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#E3F0E8'
    Draw-Box 45 17 335 147 11 '#FFFFFF' '#769787'
    Draw-Line 47 42 377 42 '#769787' 3
    foreach ($cx in @(59,71,83)) { Draw-Ring $cx 25 5 5 '#769787' }
    Draw-Box 61 56 100 90 8 '#CFE4D6'
    Draw-Box 71 68 80 58 5 '#A9CEBA'
    Draw-Ring 124 73 13 13 '#FFE500'
    Draw-Line 76 118 98 92 '#478264' 5
    Draw-Line 98 92 121 115 '#478264' 5
    Draw-Line 177 70 294 70 '#769787' 5
    Draw-Line 177 86 265 86 '#A2B5A8' 4
    Draw-Box 177 105 136 31 8 '#FFE500'
    Draw-Label 'Upload post' 191 109 17 '#294536' $true
    $graphics.Restore($state)
}
function Draw-DatabaseScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#E3F0E8'
    Draw-Box 89 31 112 117 20 '#A9CEBA' '#478264'
    foreach ($yy in @(35,69,103)) {
        Draw-Ring 90 $yy 110 35 '#478264'
        Draw-Line 91 ($yy+18) 91 ($yy+34) '#478264' 3
        Draw-Line 200 ($yy+18) 200 ($yy+34) '#478264' 3
    }
    Draw-Box 232 51 106 79 8 '#FFFFFF' '#769787'
    Draw-Box 242 62 86 48 5 '#CFE4D6'
    Draw-Line 248 104 270 81 '#478264' 5
    Draw-Line 270 81 294 102 '#478264' 5
    Draw-Label 'MEDIA' 260 112 14 '#3E584A' $true
    $graphics.Restore($state)
}
function Draw-PdfScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#F1EED8'
    Draw-Box 145 15 128 150 9 '#FFFFFF' '#9C8A36'
    Draw-Box 158 34 102 35 6 '#FFE500'
    Draw-Label 'PDF' 187 36 24 '#554700' $true
    foreach ($yy in @(84,99,114,129)) { Draw-Line 162 $yy 250 $yy '#B6B093' 3 }
    Draw-Arrow 286 90 346 90 '#8A7100'
    Draw-Ring 352 69 35 35 '#8A7100'
    $graphics.Restore($state)
}
function Draw-InternetScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#F1EED8'
    Draw-Box 52 22 322 139 10 '#FFFFFF' '#9C8A36'
    Draw-Line 54 45 372 45 '#9C8A36' 3
    foreach ($cx in @(67,79,91)) { Draw-Ring $cx 30 5 5 '#9C8A36' }
    Draw-Symbol 'globe' 177 57 '#8A7100'
    Draw-Line 137 133 286 133 '#B6B093' 4
    $graphics.Restore($state)
}
function Draw-RepoScene($x,$y) {
    $state = $graphics.Save(); $graphics.TranslateTransform([single]$x,[single]$y)
    Draw-Box 0 0 426 180 14 '#F1EED8'
    Draw-Box 69 26 282 127 10 '#FFFFFF' '#9C8A36'
    Draw-Line 71 50 349 50 '#9C8A36' 3
    Draw-Symbol 'branch' 95 71 '#8A7100'
    Draw-Label 'Repository' 165 65 22 '#554700' $true
    Draw-Line 165 103 315 103 '#B6B093' 4
    Draw-Line 165 119 275 119 '#B6B093' 4
    $graphics.Restore($state)
}
function Draw-IllustratedCard($x,$y,$title,$lines,$scene,$color) {
    $height = 412
    if ($y -ge 700) { $height = 365 }
    Draw-Box $x $y 480 $height 20 '#FFFFFF' '#D9E2DC'
    & $scene ($x+27) ($y+22)
    Draw-Label $title ($x+26) ($y+216) 29 '#172C25' $true
    $yy = $y+266
    foreach ($line in $lines) {
        Draw-Box ($x+27) ($yy+9) 7 7 3 $color
        Draw-Label $line ($x+43) $yy 21 '#34463E'
        $yy += 33
    }
}
$graphics.Clear((Get-DiagramColor '#F4F6F1'))
Draw-Box 40 28 1720 112 22 '#172C25'
Draw-Box 62 49 8 67 4 '#FFE500'
Draw-Label 'TRAFFIC TECH  /  FIELD WORKS' 89 42 40 '#FFFFFF' $true
Draw-Label 'From a field photo to a public update or a PDF report' 91 92 23 '#D3E1D8'
Draw-Label '01   FIELD TEAM  /  AUTHORIZED WORKSPACE' 60 159 25 '#245E46' $true
Draw-IllustratedCard 60 204 'Sign in & capture' @('Worker signs in on mobile','Capture or browse for photos','Logo added to uploaded photos') 'Draw-WorkerScene' '#246747'
Draw-IllustratedCard 660 204 'Upload work update' @('Add project, task and progress','Add location when available','Publish to the work application') 'Draw-UploadScene' '#246747'
Draw-IllustratedCard 1260 204 'Application storage' @('Save posts in the database','Store photos and videos','Authorized staff manage records') 'Draw-DatabaseScene' '#246747'
Draw-Arrow 552 407 647 407 '#246747'
Draw-Arrow 1152 407 1247 407 '#246747'
Draw-Line 900 616 900 689 '#77877D' 3
Draw-Line 300 689 1500 689 '#77877D' 3
Draw-Arrow 300 689 300 758 '#8A7100'
Draw-Arrow 1500 689 1500 758 '#8A7100'
Draw-Box 630 660 540 57 13 '#E1EAE2'
Draw-Label 'Signed-in staff: publish or export' 652 675 24 '#294C37' $true
Draw-Label '02   SHARING & PUBLIC ACCESS' 60 641 23 '#6B5800' $true
Draw-IllustratedCard 60 770 'Publish to GitHub' @('Review public content','Commit and push approved files','GitHub Pages builds the site') 'Draw-RepoScene' '#8A7100'
Draw-IllustratedCard 660 770 'Access on the internet' @('Visitors open the live website','Browse public posts and filters','Published gallery is read-only') 'Draw-InternetScene' '#8A7100'
Draw-IllustratedCard 1260 770 'PDF export after login' @('Only signed-in users can export','Include photos and statistics','Send the PDF to end users') 'Draw-PdfScene' '#8A7100'
Draw-Arrow 552 970 647 970 '#8A7100'
Draw-Box 60 1146 1680 38 10 '#E8E6CE'
Draw-Label 'Private accounts and live uploads require a secured server. Review all files before public publishing.' 80 1151 20 '#3B402F'
$bitmap.Save($OutputFile,[System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $bitmap.Dispose()
Write-Output "Created $OutputFile"

