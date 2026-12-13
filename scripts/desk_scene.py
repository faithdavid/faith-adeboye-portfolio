import math

S = 34.0
OX, OY = 214.0, 104.0
C = math.cos(math.radians(30))
R2 = math.sqrt(2) / 2

def p(x, y, z):
    return (OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * S)

def pts(ps):
    return " ".join(f"{a:.1f},{b:.1f}" for a, b in ps)

def poly(points, fill, extra=""):
    return f'  <polygon points="{pts(points)}" fill="{fill}"{(" " + extra) if extra else ""}/>'

def box(x0, x1, y0, y1, z0, z1, top, xf, yf):
    out = []
    out.append(poly([p(x0,y1,z0), p(x1,y1,z0), p(x1,y1,z1), p(x0,y1,z1)], yf))
    out.append(poly([p(x1,y0,z0), p(x1,y1,z0), p(x1,y1,z1), p(x1,y0,z1)], xf))
    out.append(poly([p(x0,y0,z1), p(x1,y0,z1), p(x1,y1,z1), p(x0,y1,z1)], top))
    return "\n".join(out)

def flat(x0, x1, y0, y1, z, fill):
    return poly([p(x0,y0,z), p(x1,y0,z), p(x1,y1,z), p(x0,y1,z)], fill)

def mat_z(z):
    return f"matrix({C*S:.4f},{0.5*S:.4f},{-C*S:.4f},{0.5*S:.4f},{OX:.2f},{OY-z*S:.2f})"

def disc(cx, cy, r, z, fill):
    return f'  <circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" transform="{mat_z(z)}"/>'

def shadow(cx, cy, r):
    return disc(cx, cy, r, 0.006, "url(#softShadow)")

def cylinder(cx, cy, r, z0, z1, side, top):
    """Solid cylinder: side wall down to the front arc, then the top cap.
    No bottom cap, because it is never visible from above."""
    w = 1.2247449 * S * r
    ry = R2 * S * r
    cxs, cys0 = p(cx, cy, z0)
    _, cys1 = p(cx, cy, z1)
    body = (
        f"M {cxs-w:.1f} {cys1:.1f} "
        f"L {cxs-w:.1f} {cys0:.1f} "
        f"C {cxs-w*0.55:.1f} {cys0+ry*1.33:.1f}, {cxs+w*0.55:.1f} {cys0+ry*1.33:.1f}, {cxs+w:.1f} {cys0:.1f} "
        f"L {cxs+w:.1f} {cys1:.1f} Z"
    )
    out = [f'  <path d="{body}" fill="{side}"/>']
    out.append(disc(cx, cy, r, z1, top))
    return "\n".join(out)

parts = []
parts.append('<defs><radialGradient id="softShadow"><stop offset="0" stop-color="rgba(48,40,26,0.20)"/><stop offset="0.62" stop-color="rgba(48,40,26,0.10)"/><stop offset="1" stop-color="rgba(48,40,26,0)"/></radialGradient></defs>')

# desk
parts.append(box(0,10,0,6,-0.7,0,"#e9dfc9","#cdbfa3","#bcae91"))
parts.append(poly([p(0,6,0),p(10,6,0),p(10,6,-0.08),p(0,6,-0.08)],"#f2ead7"))
# mat
parts.append(flat(1.5,7.5,2.5,5.05,0.006,"#ded2b8"))
parts.append(flat(1.62,7.38,2.62,4.93,0.008,"#e6dbc4"))

# shadows on the desk
parts.append(shadow(4.12,3.62,2.55))
parts.append(shadow(1.52,4.0,1.15))
parts.append(shadow(7.2,4.35,0.62))
parts.append(shadow(8.55,2.45,0.72))

# notebook
parts.append(box(0.85,2.2,3.35,4.65,0,0.1,"#f6f0e2","#ded3bb","#cfc3aa"))
for y in (3.6,3.95,4.3):
    parts.append(flat(1.02,2.02,y,y+0.035,0.104,"#bcae93"))
# pen
parts.append(box(1.1,1.72,3.12,3.2,0.1,0.155,"#8a4f16","#6d3d10","#5c320b"))
parts.append(flat(1.72,1.78,3.12,3.2,0.155,"#2a2824"))

# laptop screen
parts.append(box(2.5,5.75,2.66,2.82,0.2,2.1,"#1a1814","#12100d","#0b0a08"))
parts.append(poly([p(2.62,2.821,1.95),p(5.63,2.821,1.95),p(5.63,2.821,0.34),p(2.62,2.821,0.34)],"#0b0e0a"))
code = [(0.55,"#8fb7d6"),(1.35,"#9fd08a"),(0.75,"#7d776b"),(1.9,"#e7b26a"),
        (1.1,"#d8d2c2"),(1.55,"#9fd08a"),(0.65,"#7d776b"),(1.25,"#8fb7d6")]
z = 1.79
for wdt, col in code:
    parts.append(poly([p(2.74,2.822,z),p(2.74+wdt,2.822,z),p(2.74+wdt,2.822,z-0.045),p(2.74,2.822,z-0.045)],col))
    z -= 0.175
parts.append(poly([p(3.55,2.822,0.40),p(3.60,2.822,0.40),p(3.60,2.822,0.26),p(3.55,2.822,0.26)],"#e7b26a","class=\"caret\""))

# laptop base
parts.append(box(2.4,5.85,2.8,4.45,0.02,0.2,"#3a362f","#26231f","#2f2b25"))
parts.append(flat(2.62,5.6,3.02,3.95,0.204,"#211f1b"))
for i in range(4):
    y = 3.1 + i*0.2
    parts.append(flat(2.72,5.5,y,y+0.055,0.206,"#3d3931"))
parts.append(flat(3.55,4.6,4.08,4.34,0.205,"#4a453c"))

# plant pot + soil + leaves
parts.append(cylinder(8.55,2.45,0.44,0,0.6,"#a55734","#c97a4e"))
parts.append(disc(8.55,2.45,0.36,0.615,"#3a2f24"))
cx, cy = p(8.55,2.45,0.615)
leaves = [
    ("#4f6b45", f"M {cx:.1f} {cy:.1f} C {cx-12:.1f} {cy-26:.1f}, {cx-40:.1f} {cy-52:.1f}, {cx-44:.1f} {cy-86:.1f} C {cx-22:.1f} {cy-62:.1f}, {cx-8:.1f} {cy-30:.1f}, {cx:.1f} {cy:.1f} Z"),
    ("#6f8a5c", f"M {cx:.1f} {cy:.1f} C {cx+4:.1f} {cy-30:.1f}, {cx+6:.1f} {cy-64:.1f}, {cx-2:.1f} {cy-104:.1f} C {cx+18:.1f} {cy-72:.1f}, {cx+18:.1f} {cy-34:.1f}, {cx:.1f} {cy:.1f} Z"),
    ("#3f5638", f"M {cx:.1f} {cy:.1f} C {cx+16:.1f} {cy-24:.1f}, {cx+40:.1f} {cy-48:.1f}, {cx+50:.1f} {cy-78:.1f} C {cx+28:.1f} {cy-52:.1f}, {cx+10:.1f} {cy-26:.1f}, {cx:.1f} {cy:.1f} Z"),
    ("#5c7a4e", f"M {cx:.1f} {cy:.1f} C {cx-6:.1f} {cy-18:.1f}, {cx-18:.1f} {cy-36:.1f}, {cx-26:.1f} {cy-52:.1f} C {cx-8:.1f} {cy-38:.1f}, {cx+2:.1f} {cy-18:.1f}, {cx:.1f} {cy:.1f} Z"),
]
for col, d in leaves:
    parts.append(f'  <path d="{d}" fill="{col}"/>')

# mug: handle behind the body, then solid cup, then coffee
w = 1.2247449 * S * 0.42
cxs, cy0 = p(7.2,4.35,0)
_, cy1 = p(7.2,4.35,0.72)
parts.append(f'  <path d="M {cxs+w-3:.1f} {cy1+7:.1f} C {cxs+w+26:.1f} {cy1+5:.1f}, {cxs+w+26:.1f} {cy1+34:.1f}, {cxs+w-3:.1f} {cy1+32:.1f}" fill="none" stroke="#dccfb6" stroke-width="9" stroke-linecap="round"/>')
parts.append(cylinder(7.2,4.35,0.42,0,0.72,"#e3d6bd","#f7f0e2"))
parts.append(disc(7.2,4.35,0.33,0.705,"#4e2f1d"))

print("\n".join(parts))
