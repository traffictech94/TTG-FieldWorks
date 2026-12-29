param([string]$OutputFile = (Join-Path $PSScriptRoot 'Reusable-App-Project-Brief.docx'))
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$body = [System.Text.StringBuilder]::new()
function Escape-DocumentText([string]$text) { [System.Security.SecurityElement]::Escape($text) }
function Add-BriefParagraph($text,$size=22,$bold=$false,$color='263C31') {
    $weight = ''; if ($bold) { $weight = '<w:b/>' }
    $safe = Escape-DocumentText $text
    [void]$body.Append("<w:p><w:pPr><w:spacing w:after='120'/></w:pPr><w:r><w:rPr><w:rFonts w:ascii='Calibri' w:hAnsi='Calibri'/>$weight<w:color w:val='$color'/><w:sz w:val='$size'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p>")
}
function Add-BriefTable($rows) {
    [void]$body.Append("<w:tbl><w:tblPr><w:tblW w:w='9000' w:type='dxa'/><w:tblBorders><w:top w:val='single' w:sz='6' w:color='D4DED5'/><w:left w:val='single' w:sz='6' w:color='D4DED5'/><w:bottom w:val='single' w:sz='6' w:color='D4DED5'/><w:right w:val='single' w:sz='6' w:color='D4DED5'/><w:insideH w:val='single' w:sz='6' w:color='D4DED5'/><w:insideV w:val='single' w:sz='6' w:color='D4DED5'/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w='2900'/><w:gridCol w:w='6100'/></w:tblGrid>")
    foreach ($row in $rows) {
        [void]$body.Append('<w:tr>')
        for ($i=0; $i -lt 2; $i++) {
            $width=6100; $shade='FFFFFF'; $bold=''
            if ($i -eq 0) { $width=2900; $shade='E6EFE7'; $bold='<w:b/>' }
            $safe=Escape-DocumentText ([string]$row[$i])
            [void]$body.Append("<w:tc><w:tcPr><w:tcW w:w='$width' w:type='dxa'/><w:shd w:fill='$shade'/></w:tcPr><w:p><w:pPr><w:spacing w:before='70' w:after='70'/></w:pPr><w:r><w:rPr>$bold<w:color w:val='263C31'/><w:sz w:val='20'/></w:rPr><w:t xml:space='preserve'>$safe</w:t></w:r></w:p></w:tc>")
        }
        [void]$body.Append('</w:tr>')
    }
    [void]$body.Append('</w:tbl>')
}
Add-BriefParagraph 'APPLICATION PROJECT BRIEF' 34 $true
Add-BriefParagraph 'Fill in the right-hand cells. Replace the examples with your own details, then attach this document to your AI chat.' 22
Add-BriefParagraph '1  /  Project details' 26 $true '286447'
Add-BriefTable @(
    @('Application name','[Type app name]'),
    @('Project name','[Type project name]'),
    @('Organization','[Type company or team name]'),
    @('Purpose','[What should the app help people do?]'),
    @('Users and roles','[Admin, supervisor, staff, guest - describe access]'),
    @('Branding','[Logo file, colors, language]'),
    @('Hosting','[Local, private server, public website, or both]'),
    @('Public access','[What may guests see? Add URL if known]'),
    @('Data and files','[Database or workbook, photos, videos, other files]')
)
Add-BriefParagraph '2  /  Form fields' 26 $true '286447'
Add-BriefParagraph 'Edit or duplicate rows to match your next application.' 20
Add-BriefTable @(
    @('Field / type','Rules and example'),
    @('Work date / date','Required - date of activity'),
    @('Project / dropdown','Required - list project names'),
    @('Task type / dropdown','Required - list task types'),
    @('Location / text or list','Optional - site or location name'),
    @('Coordinates / numbers','Latitude and longitude, with permission'),
    @('Status / dropdown','Completed, in progress, paused, other'),
    @('Progress / number','0-100 percent'),
    @('Attachments / files','Photos, videos or other allowed files'),
    @('Description / text','[Required or optional, example text]')
)
[void]$body.Append("<w:p><w:r><w:br w:type='page'/></w:r></w:p>")
Add-BriefParagraph 'FEATURES & DELIVERY' 30 $true
Add-BriefParagraph '3  /  Select or change features' 26 $true '286447'
Add-BriefTable @(
    @('Feature','Keep, remove or describe'),
    @('Login and roles','[Who can sign in, upload, edit and manage users?]'),
    @('Gallery and search','[Tiles per page, filters, sorting, media viewer]'),
    @('Mobile camera','[Capture, watermark, date, GPS, manual fallback]'),
    @('Reports','[Period, statistics, photos, PDF or Word]'),
    @('Public publishing','[Read-only site, approved fields and media]'),
    @('Other features','[Add your own requirements]'),
    @('Design','[Light/dark, colors, logo, mobile layout]'),
    @('Schedule','[Report period or automation, if needed]')
)
Add-BriefParagraph '4  /  Copy this message into your AI chat' 26 $true '286447'
Add-BriefParagraph 'Build the application described in the attached project brief. Use the application name, project name, form fields, roles and features I entered. Create a responsive, working app with clear setup and deployment instructions. Protect private data, enforce permissions on the server, and publish only approved content. Test login, uploads, filters and reports. Explain any assumptions or hosting requirements.' 22
Add-BriefParagraph 'Tip: attach your logo or sample forms with this document. Review the generated app before publishing.' 20 $false '55685B'
$document = "<?xml version='1.0' encoding='UTF-8' standalone='yes'?><w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main'><w:body>" + $body.ToString() + "<w:sectPr><w:pgSz w:w='11906' w:h='16838'/><w:pgMar w:top='900' w:right='1000' w:bottom='900' w:left='1000'/></w:sectPr></w:body></w:document>"
$types = "<?xml version='1.0' encoding='UTF-8'?><Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/><Default Extension='xml' ContentType='application/xml'/><Override PartName='/word/document.xml' ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'/></Types>"
$rels = "<?xml version='1.0' encoding='UTF-8'?><Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships>"
$stream = [System.IO.File]::Open($OutputFile,[System.IO.FileMode]::Create,[System.IO.FileAccess]::Write)
$archive = [System.IO.Compression.ZipArchive]::new($stream,[System.IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($part in @(@('[Content_Types].xml',$types),@('_rels/.rels',$rels),@('word/document.xml',$document))) {
        $entry=$archive.CreateEntry($part[0]); $writer=[System.IO.StreamWriter]::new($entry.Open(),[System.Text.UTF8Encoding]::new($false))
        $writer.Write([string]$part[1]); $writer.Dispose()
    }
} finally { $archive.Dispose(); $stream.Dispose() }
Write-Output "Created $OutputFile"
