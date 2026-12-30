/** The TAROKA logo. If the shop is renamed in the admin settings, the new name is written out instead. */
export function Logo({ name, nameEn, dark, className = "" }: { name: string; nameEn: string; dark?: boolean; className?: string }) {
  if (nameEn.trim().toLowerCase() !== "taroka") return <span className="sign text-3xl leading-none">{name}</span>;
  return <svg viewBox="18 32 5400 1386" role="img" aria-label={name} className={className}>{dark ? onDark : onLight}</svg>;
}
const onLight = <>
    <defs>
    <linearGradient id="lt" gradientUnits="userSpaceOnUse" x1="1200" y1="0" x2="1806" y2="0">
    <stop offset="0" stopColor="#0060ec"/>
    <stop offset="1" stopColor="#12a5ee"/></linearGradient>
    <linearGradient id="lc" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="740" y2="0">
    <stop offset="0" stopColor="#0583ec"/>
    <stop offset="0.55" stopColor="#0785e8"/>
    <stop offset="1" stopColor="#04389a"/></linearGradient>
    <linearGradient id="lm" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="778" y2="0">
    <stop offset="0" stopColor="#0583ec"/>
    <stop offset="0.8" stopColor="#0a8cec"/>
    <stop offset="1" stopColor="#38c5f6"/></linearGradient>
    <linearGradient id="ll" gradientUnits="userSpaceOnUse" x1="780" y1="730" x2="600" y2="1390">
    <stop offset="0" stopColor="#04348a"/>
    <stop offset="1" stopColor="#04245c"/></linearGradient></defs>
    <path fill="url(#lc)" fillRule="evenodd" d="M300 727L397 766H640V801H386L295 762ZM296 987L392 928H752V964H402L300 1023Z"/>
    <path fill="url(#lc)" fillRule="evenodd" d="M210 747a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM242 747a22 22 0 1 0 44 0a22 22 0 1 0 -44 0ZM210 1003a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM242 1003a22 22 0 1 0 44 0a22 22 0 1 0 -44 0ZM38 870a57 57 0 1 0 114 0a57 57 0 1 0 -114 0ZM70 870a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z"/>
    <path fill="#01c4f5" fillRule="evenodd" d="M1313 804L1592 1390L1051 1062L910 1159Z"/>
    <path fill="#043a98" fillRule="evenodd" d="M322 549L798 524L775 575L710 620C690 640 675 690 642 794Z"/>
    <path fill="url(#ll)" fillRule="evenodd" d="M634 799L967 724C900 870 860 1000 783 1215L568 1397L712 964L778 848L692 848Z"/>
    <path fill="url(#lm)" fillRule="evenodd" d="M135 850H778L764 884H150Z"/>
    <path fill="#043a9a" fillRule="evenodd" d="M1749 428L910 1159C985 1060 1025 1000 1045 950L1160 680L1262 628C1480 510 1580 465 1749 428Z"/>
    <path fill="#0052cc" fillRule="evenodd" d="M1749 428C1580 465 1480 510 1262 628L1255 632L1272 686C1400 610 1560 570 1690 480Z"/>
    <path fill="url(#lt)" fillRule="evenodd" d="M1005 52L1171 444C1380 415 1600 396 1806 394C1500 448 1000 533 710 620L798 524Z"/>
    <g transform="translate(1760 480) scale(2)">
    <path fill="#031533" fillRule="evenodd" d="M26 36H299V93H192V291H126V93H26ZM238 291L371 49Q381 34 407 34Q434 34 444 49L581 291H510L407 112L308 291ZM600 36H765C825 36 864 70 864 120C864 165 835 198 788 203L870 291H788L684 180V155H765C788 155 801 142 801 124C801 105 788 92 765 92H664V291H600ZM1035 28C1130 28 1185 75 1185 164C1185 252 1130 300 1035 300C940 300 886 252 886 164C886 75 940 28 1035 28ZM1035 85C975 85 948 112 948 164C948 216 975 244 1035 244C1095 244 1122 216 1122 164C1122 112 1095 85 1035 85ZM1210 36H1275V291H1210ZM1288 158H1345L1474 291H1390L1288 186ZM1475 291L1608 49Q1618 34 1644 34Q1671 34 1681 49L1818 291H1747L1644 112L1545 291Z"/>
    <path fill="#0163ea" d="M1288 158L1350 95L1428 86L1345 158Z"/>
    <path fill="#01c6f8" d="M1350 95L1409 33L1498 31L1428 86Z"/></g>
</>;
const onDark = <>
    <defs>
    <linearGradient id="dt" gradientUnits="userSpaceOnUse" x1="1200" y1="0" x2="1806" y2="0">
    <stop offset="0" stopColor="#0062f5"/>
    <stop offset="1" stopColor="#1f8df5"/></linearGradient>
    <linearGradient id="dc" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="740" y2="0">
    <stop offset="0" stopColor="#04cbf8"/>
    <stop offset="0.6" stopColor="#06bdf5"/>
    <stop offset="1" stopColor="#0a62e6"/></linearGradient>
    <linearGradient id="df" gradientUnits="userSpaceOnUse" x1="1080" y1="1000" x2="1330" y2="1130">
    <stop offset="0" stopColor="#0a8ee6"/>
    <stop offset="0.7" stopColor="#01c8f8"/></linearGradient></defs>
    <path fill="url(#dc)" fillRule="evenodd" d="M300 727L397 766H640V801H386L295 762ZM296 987L392 928H752V964H402L300 1023Z"/>
    <path fill="url(#dc)" fillRule="evenodd" d="M210 747a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM242 747a22 22 0 1 0 44 0a22 22 0 1 0 -44 0ZM210 1003a54 54 0 1 0 108 0a54 54 0 1 0 -108 0ZM242 1003a22 22 0 1 0 44 0a22 22 0 1 0 -44 0ZM38 870a57 57 0 1 0 114 0a57 57 0 1 0 -114 0ZM70 870a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z"/>
    <path fill="url(#df)" fillRule="evenodd" d="M1313 804L1592 1390L1051 1062L910 1159Z"/>
    <path fill="#0062f5" fillRule="evenodd" d="M322 549L798 524L775 575L710 620C690 640 675 690 642 794Z"/>
    <path fill="#c3ebfe" fillRule="evenodd" d="M634 799L967 724C900 870 860 1000 783 1215L568 1397L712 964L778 848L692 848Z"/>
    <path fill="#06c8f7" fillRule="evenodd" d="M135 850H778L764 884H150Z"/>
    <path fill="#8adbfe" fillRule="evenodd" d="M1749 428L910 1159C985 1060 1025 1000 1045 950L1160 680L1262 628C1480 510 1580 465 1749 428Z"/>
    <path fill="url(#dt)" fillRule="evenodd" d="M1005 52L1171 444C1380 415 1600 396 1806 394C1500 448 1000 533 710 620L798 524Z"/>
    <g transform="translate(1760 480) scale(2)">
    <path fill="#ffffff" fillRule="evenodd" d="M26 36H299V93H192V291H126V93H26ZM238 291L371 49Q381 34 407 34Q434 34 444 49L581 291H510L407 112L308 291ZM600 36H765C825 36 864 70 864 120C864 165 835 198 788 203L870 291H788L684 180V155H765C788 155 801 142 801 124C801 105 788 92 765 92H664V291H600ZM1035 28C1130 28 1185 75 1185 164C1185 252 1130 300 1035 300C940 300 886 252 886 164C886 75 940 28 1035 28ZM1035 85C975 85 948 112 948 164C948 216 975 244 1035 244C1095 244 1122 216 1122 164C1122 112 1095 85 1035 85ZM1210 36H1275V291H1210ZM1288 158H1345L1474 291H1390L1288 186ZM1475 291L1608 49Q1618 34 1644 34Q1671 34 1681 49L1818 291H1747L1644 112L1545 291Z"/>
    <path fill="#0163ea" d="M1288 158L1350 95L1428 86L1345 158Z"/>
    <path fill="#01c6f8" d="M1350 95L1409 33L1498 31L1428 86Z"/></g>
</>;
