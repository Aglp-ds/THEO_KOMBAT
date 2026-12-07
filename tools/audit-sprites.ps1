Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$references = @('System.Drawing.Common', 'System.Drawing.Primitives', 'System.Collections', 'System.Private.Windows.GdiPlus', 'System.Private.Windows.Core')
Add-Type -ReferencedAssemblies $references -TypeDefinition @'
using System;
using System.Drawing;
using System.Collections.Generic;
public class SpriteAudit {
  public static string Scan(string path, bool frames) {
    using (var b = new Bitmap(path)) {
      string result = String.Format("{0}x{1} cornerAlpha={2}",b.Width,b.Height,b.GetPixel(0,0).A);
      if (!frames) return result;
      var ranges = new List<string>(); int start=-1;
      for(int x=0;x<b.Width;x++) {
        bool occupied=false;
        for(int y=0;y<b.Height;y++) if(b.GetPixel(x,y).A>20) {occupied=true;break;}
        if(occupied && start<0) start=x;
        if((!occupied || x==b.Width-1) && start>=0) {
          int end=occupied?x:x-1, top=b.Height, bottom=0;
          if(end-start>30) {
            for(int px=start;px<=end;px++) for(int py=0;py<b.Height;py++)
              if(b.GetPixel(px,py).A>20) {top=Math.Min(top,py);bottom=Math.Max(bottom,py);}
            ranges.Add(String.Format("[{0},{1},{2},{3}]",start,top,end-start+1,bottom-top+1));
          }
          start=-1;
        }
      }
      return result+"\n"+String.Join(", ", ranges);
    }
  }
}
'@
foreach ($file in Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot '../assets/stages') -Recurse -Filter *.png) {
  Write-Output "$($file.Directory.Name)/$($file.Name): $([SpriteAudit]::Scan($file.FullName, $true))"
}
