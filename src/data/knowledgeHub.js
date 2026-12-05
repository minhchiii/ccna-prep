export const DOMAINS = [
  {
    id: "Network Fundamentals",
    weight: 20,
    color: "#0066a1",
    badgeBg: "bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200",
    description:
      "Thiết bị mạng, mô hình OSI/TCP-IP, cấu trúc liên kết, cáp truyền dẫn, IPv4/IPv6 & Subnetting, không dây cơ bản, ảo hóa & chuyển mạch.",
    topics: [
      {
        id: "Network Devices & Topologies",
        title: "Thiết bị mạng & Mô hình Topology",
        summary:
          "Router (Layer 3 định tuyến giữa các subnet), Switch Layer 2 (MAC table, collision domain riêng từng port), Switch Layer 3 (SVI/routed port), Firewall/NGFW, WLC & AP. Mô hình 2-tier (Collapsed Core) và 3-tier (Core - Distribution - Access), Spine-Leaf (Data Center).",
        keyPoints: [
          "Switch Layer 2 chia nhỏ Collision Domain (mỗi port 1 collision domain), nhưng tất cả port thuộc cùng 1 Broadcast Domain (trừ khi chia VLAN).",
          "Router chia nhỏ cả Broadcast Domain lẫn Collision Domain.",
          "Spine-Leaf: mỗi Leaf switch kết nối tới MỌI Spine switch; không kết nối Leaf-to-Leaf hay Spine-to-Spine.",
          "SOHO / Small Office thường kết hợp Router + Switch + AP tích hợp.",
        ],
        cli: [
          "show mac address-table",
          "show interfaces status",
          "show version",
        ],
        references: [
          {
            title: "Cisco CCNA 200-301 Exam Topics",
            url: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
          },
          {
            title: "Cisco Campus Network Design (2-Tier & 3-Tier)",
            url: "https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Campus/campover.html",
          },
        ],
      },
      {
        id: "Cabling & Physical Interfaces",
        title: "Cáp truyền dẫn & Chuẩn quang (Fiber / UTP)",
        summary:
          "Phân biệt cáp đồng UTP (Cat5e/Cat6/Cat6a, tối đa 100m, PoE) và cáp quang Single-Mode (SMF, lõi ~9µm, laser, đi xa hàng chục km) vs Multi-Mode (MMF, lõi 50/62.5µm, LED, khoảng cách ngắn). Lỗi giao diện: Runts, Giants, CRC, Collisions, Duplex mismatch.",
        keyPoints: [
          "1000BASE-SX: Multimode fiber (MMF), bước sóng 850nm, tối đa ~220–550m.",
          "1000BASE-LX/LH: Hỗ trợ cả MMF (tới 550m, cần mode-conditioning patch cord trên một số loại) và SMF (tới 10 km).",
          "1000BASE-ZX: Single-mode fiber (SMF), bước sóng 1550nm, đi xa tới ~70 km (có nguồn ghi tới 100 km tùy loại).",
          "Duplex mismatch (1 bên Half, 1 bên Full): bên Half báo Late Collisions; bên Full báo FCS/CRC errors.",
        ],
        cli: [
          "show interfaces GigabitEthernet0/1",
          "show controllers",
          "duplex full | speed 1000",
        ],
        references: [
          {
            title: "Cisco SFP Transceiver Modules Compatibility",
            url: "https://www.cisco.com/c/en/us/products/interfaces-modules/transceiver-modules/index.html",
          },
        ],
      },
      {
        id: "IPv4 & Subnetting",
        title: "Đánh địa chỉ IPv4 & Subnetting (VLSM)",
        summary:
          "Private IP (RFC 1918): 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31), 192.168.0.0/16. APIPA: 169.254.0.0/16. Công thức tính số host usable = 2^h - 2 (trừ Network ID và Broadcast). Block size = 256 - octet thú vị của Subnet Mask.",
        keyPoints: [
          "600 hosts -> cần ít nhất 2^10 - 2 = 1022 usable IPs -> /22 -> Subnet mask 255.255.252.0.",
          "Point-to-point WAN link giữa 2 router: /30 (2 usable IPs) hoặc /31 (RFC 3021).",
          "Địa chỉ Private không định tuyến trực tiếp trên Internet (cần NAT).",
          "Loopback: 127.0.0.0/8 (127.0.0.1).",
        ],
        cli: [
          "ip address 10.10.10.1 255.255.252.0",
          "show ip interface brief",
        ],
        references: [
          {
            title: "Cisco IP Addressing and Subnetting for New Users",
            url: "https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13788-3.html",
          },
        ],
      },
      {
        id: "IPv6 Addressing",
        title: "Đánh địa chỉ IPv6 (Global Unicast, Link-Local, EUI-64)",
        summary:
          "IPv6 dài 128-bit (8 nhóm hex). Rút gọn số 0 đầu mỗi nhóm và thay 1 chuỗi nhóm 0 liên tiếp bằng `::` (chỉ dùng 1 lần). Link-Local: FE80::/10; Unique Local: FC00::/7 (FD00::/8); Global Unicast: 2000::/3; Multicast: FF00::/8.",
        keyPoints: [
          "EUI-64: chèn FFFE vào giữa 48-bit MAC và đảo bit thứ 7 (U/L bit).",
          "IPv6 KHÔNG có Broadcast — thay bằng Multicast (FF02::1 All Nodes, FF02::2 All Routers) và Anycast.",
          "SLAAC dùng ICMPv6 Neighbor Discovery (RS / RA) để tự động nhận prefix /64.",
          "Loopback IPv6: ::1/128; Unspecified: ::/128.",
        ],
        cli: [
          "ipv6 unicast-routing",
          "ipv6 address 2001:db8:1::/64 eui-64",
          "ipv6 address autoconfig",
          "show ipv6 interface brief",
        ],
        references: [
          {
            title: "Cisco Implementing IPv6 Addressing and Basic Connectivity",
            url: "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipv6_basic/configuration/xe-16/ip6b-xe-16-book.html",
          },
        ],
      },
      {
        id: "OSI, TCP/UDP & Switching Logic",
        title: "Mô hình OSI/TCP-IP, TCP vs UDP & Cơ chế Switch",
        summary:
          "Switch học Source MAC khi frame đi vào port (MAC Learning), forward theo Destination MAC; nếu chưa biết Destination MAC hoặc là Broadcast/Multicast thì Flood ra mọi port cùng VLAN (trừ port nhận).",
        keyPoints: [
          "TCP (Connection-oriented): 3-way handshake (SYN, SYN-ACK, ACK), Flow control (Windowing), tin cậy (HTTP, HTTPS, SSH, FTP, SMTP).",
          "UDP (Connectionless): nhẹ, nhanh, không đảm bảo thứ tự/gửi lại (DNS, DHCP, TFTP, SNMP, Syslog, NTP, VoIP).",
          "Encapsulation: Data -> Segment (L4) -> Packet (L3) -> Frame (L2) -> Bits (L1).",
        ],
        cli: [
          "show mac address-table dynamic",
          "clear mac address-table dynamic",
        ],
        references: [
          {
            title: "Cisco Switching Fundamentals",
            url: "https://learningnetwork.cisco.com/s/learning-plan-detail-standard?ltui__urlRecordId=a1c3i0000007hY3AAI",
          },
        ],
      },
    ],
  },
  {
    id: "Network Access",
    weight: 20,
    color: "#0284c7",
    badgeBg: "bg-cyan-100 text-cyan-900 dark:bg-cyan-900/40 dark:text-cyan-200",
    description:
      "VLAN, Trunking (802.1Q), CDP/LLDP, EtherChannel (LACP/PAgP), Rapid PVST+ (STP), kiến trúc WLAN & quản trị WLC.",
    topics: [
      {
        id: "VLANs & Trunking (802.1Q)",
        title: "VLAN, Access/Trunk Port & Native VLAN",
        summary:
          "VLAN tách Broadcast Domain ở Layer 2. Trunking (IEEE 802.1Q) chèn 4-byte tag để truyền nhiều VLAN qua 1 link. Native VLAN không bị gắn tag trên trunk — phải khớp nhau ở cả 2 đầu trunk (tránh VLAN hopping & CDP mismatch).",
        keyPoints: [
          "DTP (Dynamic Trunking Protocol): dynamic desirable chủ động gạ trunk; dynamic auto thụ động chờ; nonegotiate tắt DTP.",
          "Voice VLAN: port access cấu hình cả `switchport access vlan X` (data) và `switchport voice vlan Y` (voice).",
          "Router-on-a-Stick: dùng sub-interface trên router (`encapsulation dot1Q <vlan>`) để định tuyến giữa các VLAN.",
        ],
        cli: [
          "switchport mode trunk",
          "switchport trunk native vlan 99",
          "switchport trunk allowed vlan 10,20,30",
          "show interfaces trunk",
          "show vlan brief",
        ],
        references: [
          {
            title: "Cisco Configuring VLANs and 802.1Q Trunks",
            url: "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-3/configuration_guide/vlan/b_173_vlan_9300_cg.html",
          },
        ],
      },
      {
        id: "CDP & LLDP Discovery",
        title: "Giao thức khám phá láng giềng (CDP & LLDP)",
        summary:
          "CDP (Cisco proprietary, Layer 2, bật mặc định) và LLDP (chuẩn mở IEEE 802.1AB, hỗ trợ đa hãng) giúp xem thiết bị đấu nối trực tiếp, port đối diện, IP quản trị và IOS version.",
        keyPoints: [
          "CDP gửi quảng bá mỗi 60s, Holdtime 180s.",
          "LLDP gửi mỗi 30s, Holdtime 120s; cần bật global bằng `lldp run`.",
          "Nên tắt CDP/LLDP trên các port hướng ra thiết bị người dùng / Internet để giảm rủi ro lộ thông tin.",
        ],
        cli: [
          "show cdp neighbors detail",
          "no cdp enable (trên interface)",
          "lldp run / show lldp neighbors detail",
        ],
        references: [
          {
            title: "Cisco Discovery Protocol & LLDP Configuration",
            url: "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/cdp/configuration/15-mt/cdp-15-mt-book.html",
          },
        ],
      },
      {
        id: "EtherChannel (LACP & PAgP)",
        title: "EtherChannel (LACP / PAgP / Static On)",
        summary:
          "Gộp tối đa 8 liên kết vật lý thành 1 Port-Channel logic giúp tăng băng thông và dự phòng mà không bị STP block. LACP (802.3ad): `active` / `passive`; PAgP (Cisco): `desirable` / `auto`; Static: `on`.",
        keyPoints: [
          "LACP hoạt động nếu 2 đầu là `active-active` hoặc `active-passive` (KHÔNG nối được nếu cả 2 là `passive`).",
          "PAgP hoạt động nếu `desirable-desirable` hoặc `desirable-auto` (KHÔNG nối được nếu cả 2 là `auto`).",
          "Các port thành viên PHẢI khớp: Speed, Duplex, Native VLAN, Allowed VLANs, Access/Trunk mode.",
        ],
        cli: [
          "channel-group 1 mode active",
          "show etherchannel summary",
          "port-channel load-balance src-dst-ip",
        ],
        references: [
          {
            title: "Cisco EtherChannel Configuration Guide",
            url: "https://www.cisco.com/c/en/us/support/docs/lan-switching/etherchannel/12023-4.html",
          },
        ],
      },
      {
        id: "Spanning Tree (Rapid PVST+)",
        title: "Spanning Tree Protocol (STP / Rapid PVST+)",
        summary:
          "Ngăn loop Layer 2. Bầu chọn Root Bridge theo Bridge ID nhỏ nhất (Priority mặc định 32768 + VLAN ID + MAC). Rapid PVST+ (802.1w) hội tụ nhanh với 3 trạng thái: Discarding, Learning, Forwarding.",
        keyPoints: [
          "Thứ tự bầu Root Port: Lowest Root Path Cost -> Lowest Upstream Bridge ID -> Lowest Upstream Port Priority -> Lowest Upstream Port ID.",
          "PortFast: đưa access port nối trực tiếp tới PC/Server vào Forwarding ngay lập tức (tránh chờ 30s).",
          "BPDU Guard: nếu port bật PortFast nhận được BPDU -> chuyển ngay vào err-disabled để chống rogue switch.",
        ],
        cli: [
          "spanning-tree vlan 10 root primary",
          "spanning-tree portfast",
          "spanning-tree bpduguard enable",
          "show spanning-tree",
        ],
        references: [
          {
            title: "Cisco Understanding Rapid Spanning Tree Protocol (802.1w)",
            url: "https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html",
          },
        ],
      },
      {
        id: "Wireless Architectures & WLC",
        title: "Kiến trúc Wi-Fi (Autonomous, Split-MAC, CAPWAP)",
        summary:
          "Autonomous AP hoạt động độc lập; Split-MAC dùng Lightweight AP (LAP) kết nối về WLC qua tunnel CAPWAP (UDP 5246 Control, UDP 5247 Data); Cloud-managed (Meraki) quản lý từ cloud.",
        keyPoints: [
          "CAPWAP Control Plane được mã hóa bằng DTLS (mặc định); Data Plane có thể mã hóa tùy chọn.",
          "FlexConnect AP cho phép chuyển mạch traffic nội bộ tại chi nhánh (Local Switching) khi mất kết nối WAN tới WLC.",
          "Băng tần 2.4 GHz có 3 kênh không chồng lấn: 1, 6, 11. Băng tần 5 GHz nhiều kênh không chồng lấn hơn & ít nhiễu hơn.",
        ],
        cli: [
          "switchport trunk allowed vlan ... (cho WLC / FlexConnect AP)",
          "show ap summary (WLC)",
        ],
        references: [
          {
            title: "Cisco CAPWAP & Split-MAC Architecture Overview",
            url: "https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/17-3/config-guide/b_wl_17_3_cg.html",
          },
        ],
      },
    ],
  },
  {
    id: "IP Connectivity",
    weight: 25,
    color: "#0f766e",
    badgeBg: "bg-teal-100 text-teal-900 dark:bg-teal-900/40 dark:text-teal-200",
    description:
      "Bảng định tuyến (Longest Prefix Match, AD, Metric), Static Routing (IPv4/IPv6), OSPFv2 (DR/BDR, Area 0), và FHRP (HSRP/VRRP/GLBP).",
    topics: [
      {
        id: "Routing Table & Longest Prefix Match",
        title: "Bảng định tuyến, AD & Longest Prefix Match",
        summary:
          "Router chọn đường đi theo **Longest Prefix Match** (subnet mask dài nhất khớp với IP đích) TRƯỚC KHI xét Administrative Distance (AD) hay Metric.",
        keyPoints: [
          "Ví dụ: Đích 10.10.10.14 khớp cả 10.10.10.8/29 (.8-.15) và 10.10.10.0/24 -> luôn chọn /29 vì prefix dài hơn!",
          "AD mặc định: Connected (0), Static (1), eBGP (20), EIGRP Internal (90), OSPF (110), IS-IS (115), RIP (120), iBGP (200).",
          "Floating Static Route: đặt AD lớn hơn routing protocol chính (ví dụ `ip route 0.0.0.0 0.0.0.0 10.1.1.2 120` để dự phòng cho OSPF AD 110).",
        ],
        cli: [
          "show ip route",
          "ip route 0.0.0.0 0.0.0.0 10.0.0.2",
          "ipv6 route ::/0 2001:db8::1",
        ],
        references: [
          {
            title: "Cisco Route Selection in Cisco Routers",
            url: "https://www.cisco.com/c/en/us/support/docs/ip/enhanced-interior-gateway-routing-protocol-eigrp/8651-21.html",
          },
        ],
      },
      {
        id: "OSPFv2 Single-Area",
        title: "OSPFv2 (Neighbor, DR/BDR, Cost, Router ID)",
        summary:
          "OSPF là Link-State protocol (AD 110, Metric = Reference Bandwidth / Interface Bandwidth, mặc định Ref BW = 100 Mbps). CCNA tập trung OSPFv2 Single-Area (Area 0).",
        keyPoints: [
          "Điều kiện lên FULL Neighbor: Area ID, Hello/Dead timer (10s/40s Broadcast), Subnet/Mask, Authentication, MTU khớp nhau, Router ID duy nhất.",
          "Thứ tự chọn Router ID: Cấu hình tay `router-id` -> Loopback IP cao nhất -> Physical IP interface đang UP cao nhất.",
          "Bầu DR/BDR (trên mạng Broadcast/NBMA): OSPF Priority cao nhất (mặc định 1, đặt 0 = không tham gia) -> Router ID cao nhất. Không preempt khi DR đã tồn tại.",
        ],
        cli: [
          "router ospf 1",
          "router-id 1.1.1.1",
          "network 10.0.0.0 0.0.0.255 area 0",
          "ip ospf 1 area 0 (trên interface)",
          "show ip ospf neighbor",
        ],
        references: [
          {
            title: "Cisco OSPF Design & Configuration Guide",
            url: "https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/7039-1.html",
          },
        ],
      },
      {
        id: "FHRP (HSRP / VRRP / GLBP)",
        title: "First Hop Redundancy Protocol (HSRP / VRRP / GLBP)",
        summary:
          "Cung cấp Default Gateway dự phòng bằng Virtual IP & Virtual MAC. HSRP (Cisco, Active/Standby, priority mặc định 100); VRRP (chuẩn mở RFC, Master/Backup); GLBP (Cisco, cân bằng tải Active Virtual Gateway + nhiều AVF).",
        keyPoints: [
          "HSRP: Priority cao nhất thắng (mặc định 100); cần `standby X preempt` để router priority cao hơn giành lại quyền Active khi hồi phục.",
          "Virtual MAC HSRP v1: `0000.0c07.acXX` (XX là group hex); v2: `0000.0c9f.fXXX`.",
        ],
        cli: [
          "standby 10 ip 192.168.1.1",
          "standby 10 priority 110",
          "standby 10 preempt",
          "show standby brief",
        ],
        references: [
          {
            title: "Cisco First Hop Redundancy Protocols Configuration",
            url: "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipapp_fhrp/configuration/xe-16/fhp-xe-16-book.html",
          },
        ],
      },
    ],
  },
  {
    id: "IP Services",
    weight: 10,
    color: "#2563eb",
    badgeBg: "bg-indigo-100 text-indigo-900 dark:bg-indigo-900/40 dark:text-indigo-200",
    description:
      "NAT/PAT, NTP, DHCP, DNS, SNMP, Syslog, QoS, SSH, và truyền file TFTP/FTP.",
    topics: [
      {
        id: "NAT & PAT",
        title: "NAT (Static, Dynamic) & PAT (Overload)",
        summary:
          "Chuyển đổi Private IP (Inside Local) sang Public IP (Inside Global). PAT (NAT Overload) dùng thêm số Port để nhiều host dùng chung 1 Public IP.",
        keyPoints: [
          "Bắt buộc gắn `ip nat inside` trên cổng LAN và `ip nat outside` trên cổng WAN.",
          "PAT dùng từ khóa `overload` ở cuối lệnh `ip nat inside source list ... interface ... overload`.",
        ],
        cli: [
          "ip nat inside source list 1 interface Gi0/0 overload",
          "show ip nat translations",
          "show ip nat statistics",
        ],
        references: [
          {
            title: "Cisco NAT Configuration & Verification",
            url: "https://www.cisco.com/c/en/us/support/docs/ip/network-address-translation-nat/13772-12.html",
          },
        ],
      },
      {
        id: "DHCP, DNS & NTP",
        title: "DHCP (DORA & Relay), DNS & NTP",
        summary:
          "DHCP cấp IP động qua 4 bước DORA (Discover, Offer, Request, Ack — UDP 67/68). Khi DHCP Server ở subnet khác, dùng `ip helper-address` trên interface gateway. NTP (UDP 123) đồng bộ thời gian theo Stratum (0..15, 16 = unsynchronized).",
        keyPoints: [
          "DHCP Snooping bảo vệ chống Rogue DHCP Server bằng cách chỉ tin cổng Uplink (`ip dhcp snooping trust`).",
          "NTP Stratum thấp hơn = gần nguồn chuẩn hơn (Stratum 1 là atomic/GPS clock).",
        ],
        cli: [
          "ip dhcp excluded-address 192.168.1.1 192.168.1.10",
          "ip helper-address 10.1.1.10",
          "ntp server 10.1.1.20",
          "show ntp associations",
        ],
        references: [
          {
            title: "Cisco IP Services Configuration Guide (DHCP/NTP)",
            url: "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/ipaddr_dhcp/configuration/xe-16/dhcp-xe-16-book.html",
          },
        ],
      },
      {
        id: "Syslog, SNMP, SSH & QoS",
        title: "Syslog (Levels 0–7), SNMP, SSH & QoS",
        summary:
          "Syslog (UDP 514) gửi log về server theo 8 mức độ nghiêm trọng từ 0 (Emergency - nặng nhất) đến 7 (Debugging). SNMP (UDP 161/162) giám sát mạng (v3 hỗ trợ auth + encryption). SSH (TCP 22) thay thế Telnet (TCP 23) để quản trị mã hóa.",
        keyPoints: [
          "8 mức Syslog (nhớ mẹo: Every Awesome Cisco Engineer Will Need Icecream Daily): 0-Emergency, 1-Alert, 2-Critical, 3-Error, 4-Warning, 5-Notification, 6-Informational, 7-Debugging.",
          "SNMPv3 dùng AuthPriv để cả xác thực (SHA/MD5) lẫn mã hóa (AES).",
          "QoS: Classification, Marking (DSCP EF=46 cho Voice), Queuing, Policing (drop vượt ngưỡng) vs Shaping (buffer làm mượt).",
        ],
        cli: [
          "logging host 10.1.1.50",
          "logging trap informational",
          "transport input ssh",
          "snmp-server group NETOPS v3 priv",
        ],
        references: [
          {
            title: "Cisco IOS Syslog & SNMP Configuration",
            url: "https://www.cisco.com/c/en/us/td/docs/ios-xml/ios/esm/command/esm-cr-book.html",
          },
        ],
      },
    ],
  },
  {
    id: "Security Fundamentals",
    weight: 15,
    color: "#b91c1c",
    badgeBg: "bg-rose-100 text-rose-900 dark:bg-rose-900/40 dark:text-rose-200",
    description:
      "Mối đe dọa & lỗ hổng, chính sách bảo mật, VPN/IPsec, ACL, bảo mật Layer 2 (Port Security, DHCP Snooping, DAI), AAA & WPA2/WPA3.",
    topics: [
      {
        id: "ACLs (Standard & Extended)",
        title: "Access Control Lists (Standard & Extended)",
        summary:
          "ACL lọc gói tin tuần tự từ trên xuống dưới (first-match), cuối mọi ACL luôn có `deny any` ngầm định. Dùng Wildcard Mask (ngược với Subnet Mask: bit 0 = phải khớp, bit 1 = bỏ qua).",
        keyPoints: [
          "Standard ACL (1–99, 1300–1999): chỉ lọc Source IP → đặt GẦN ĐÍCH (Destination).",
          "Extended ACL (100–199, 2000–2699): lọc Source IP, Dest IP, Protocol, Port → đặt GẦN NGUỒN (Source).",
          "Nếu ACL chỉ có dòng `deny` mà quên `permit any` ở cuối thì toàn bộ traffic còn lại bị chặn hết.",
        ],
        cli: [
          "access-list 100 permit tcp 10.1.1.0 0.0.0.255 any eq 443",
          "ip access-group 100 in",
          "show access-lists",
        ],
        references: [
          {
            title: "Cisco Configure Commonly Used IP ACLs",
            url: "https://www.cisco.com/c/en/us/support/docs/security/ios-firewall/23602-confaccesslists.html",
          },
        ],
      },
      {
        id: "Layer 2 Security",
        title: "Bảo mật Layer 2 (Port Security, DHCP Snooping, DAI)",
        summary:
          "Chống tấn công nội bộ LAN: MAC Flooding (Port Security), Rogue DHCP (DHCP Snooping), ARP Spoofing/Poisoning (Dynamic ARP Inspection - DAI dựa trên bảng DHCP Snooping Binding).",
        keyPoints: [
          "Port Security violation modes: Shutdown (mặc định, err-disabled + SNMP trap), Restrict (drop + syslog/counter), Protect (drop im lặng).",
          "Sticky MAC (`switchport port-security mac-address sticky`): tự học MAC động và ghi vào running-config.",
          "DAI kiểm tra gói ARP trên untrusted port khớp với DHCP Snooping Binding Table.",
        ],
        cli: [
          "switchport port-security",
          "switchport port-security maximum 2",
          "switchport port-security violation restrict",
          "ip dhcp snooping / ip arp inspection vlan 10",
        ],
        references: [
          {
            title: "Cisco Catalyst Layer 2 Security Configuration",
            url: "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-3/configuration_guide/sec/b_173_sec_9300_cg.html",
          },
        ],
      },
      {
        id: "AAA, VPN & Wireless Security",
        title: "AAA (TACACS+/RADIUS), VPN & Bảo mật Wi-Fi (WPA2/WPA3)",
        summary:
          "TACACS+ (TCP 49, Cisco, tách riêng A-A-A và mã hóa toàn bộ gói) vs RADIUS (UDP 1812/1813, gộp Auth+Authz, chỉ mã hóa password). WPA3 dùng SAE (Dragonfly) cung cấp Perfect Forward Secrecy (PFS).",
        keyPoints: [
          "WPA3-Personal thay thế PSK 4-way handshake bằng SAE (Simultaneous Authentication of Equals) → chống offline dictionary attack và có Perfect Forward Secrecy.",
          "802.1X (WPA2/WPA3-Enterprise) dùng EAP giữa Supplicant (Client), Authenticator (AP/Switch) và Authentication Server (RADIUS/ISE).",
          "Site-to-Site VPN thường dùng IPsec (ESP mã hóa + toàn vẹn).",
        ],
        cli: [
          "aaa new-model",
          "aaa authentication login default group tacacs+ local",
        ],
        references: [
          {
            title: "Cisco TACACS+ vs RADIUS Comparison",
            url: "https://www.cisco.com/c/en/us/support/docs/security-system/tacacs/13825-tacacs-radius-compare.html",
          },
        ],
      },
    ],
  },
  {
    id: "Automation and Programmability",
    weight: 10,
    color: "#6d28d9",
    badgeBg: "bg-violet-100 text-violet-900 dark:bg-violet-900/40 dark:text-violet-200",
    description:
      "SDN & Cisco DNA Center, AI/ML trong vận hành mạng, REST APIs, JSON/YAML/XML, Ansible, Terraform & Puppet/Chef.",
    topics: [
      {
        id: "SDN & Cisco DNA Center",
        title: "Kiến trúc SDN (Control/Data/Management Plane) & DNA Center",
        summary:
          "SDN tách Control Plane tập trung về Controller, giao tiếp xuống thiết bị qua Southbound API (OpenFlow, NETCONF, RESTCONF) và cung cấp Northbound REST API cho ứng dụng.",
        keyPoints: [
          "Cisco DNA Center (Catalyst Center): quản trị tập trung Intent-Based Networking, cung cấp Assurance, Automation, SD-Access.",
          "Underlay network: hạ tầng vật lý IP/OSPF/IS-IS; Overlay network: VXLAN / LISP chạy phía trên trong SD-Access.",
        ],
        cli: ["GET /dna/intent/api/v1/network-device"],
        references: [
          {
            title: "Cisco DNA Center Platform & Intent APIs",
            url: "https://developer.cisco.com/docs/dna-center/",
          },
        ],
      },
      {
        id: "REST APIs & Data Formats",
        title: "REST APIs (HTTP Methods, Status Codes) & JSON",
        summary:
          "REST API giao tiếp qua HTTP/HTTPS: GET (đọc), POST (tạo mới), PUT (ghi đè toàn bộ), PATCH (cập nhật một phần), DELETE (xóa). Dữ liệu trả về thường ở định dạng JSON (`{key: value}` và `[array]`).",
        keyPoints: [
          "HTTP Status Codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error.",
          "JSON dùng cặp ngoặc nhọn `{}` cho object, ngoặc vuông `[]` cho array; YAML dùng thụt đầu dòng (indentation).",
        ],
        cli: [
          "curl -X GET https://dnac/api/v1/network-device -H 'X-Auth-Token: ...'",
        ],
        references: [
          {
            title: "Cisco DevNet Network Programmability Basics",
            url: "https://developer.cisco.com/learning/",
          },
        ],
      },
      {
        id: "Configuration Management (Ansible / Terraform)",
        title: "Ansible, Terraform, Puppet & Chef",
        summary:
          "So sánh công cụ tự động hóa: Ansible (Agentless, dùng SSH/NETCONF, ngôn ngữ YAML Playbook, Push model) vs Puppet/Chef (cài Agent trên node, Pull model) vs Terraform (IaC khai báo bằng HCL).",
        keyPoints: [
          "Ansible KHÔNG cần cài agent trên thiết bị Cisco IOS (`agentless`), chạy qua SSH bằng YAML Playbooks và Inventory file.",
          "Puppet dùng TCP 8140, Chef dùng Ruby recipes; cả hai mặc định Pull model với agent.",
          "Terraform dùng file `.tf` (HCL) và duy trì state file để quản lý vòng đời hạ tầng cloud/network.",
        ],
        cli: ["ansible-playbook -i hosts.ini configure_vlans.yml"],
        references: [
          {
            title: "Cisco Automation & Configuration Management Overview",
            url: "https://developer.cisco.com/site/ansible/",
          },
        ],
      },
    ],
  },
];

export const CHEAT_SHEETS = [
  {
    id: "subnetting",
    title: "Bảng Subnetting IPv4 nhanh (/24 → /30)",
    columns: ["CIDR", "Subnet Mask", "Wildcard Mask", "Block Size", "Usable Hosts"],
    rows: [
      ["/22", "255.255.252.0", "0.0.3.255", "4 (octet 3)", "1,022"],
      ["/23", "255.255.254.0", "0.0.1.255", "2 (octet 3)", "510"],
      ["/24", "255.255.255.0", "0.0.0.255", "1 (octet 3)", "254"],
      ["/25", "255.255.255.128", "0.0.0.127", "128", "126"],
      ["/26", "255.255.255.192", "0.0.0.63", "64", "62"],
      ["/27", "255.255.255.224", "0.0.0.31", "32", "30"],
      ["/28", "255.255.255.240", "0.0.0.15", "16", "14"],
      ["/29", "255.255.255.248", "0.0.0.7", "8", "6"],
      ["/30", "255.255.255.252", "0.0.0.3", "4", "2"],
    ],
  },
  {
    id: "ad",
    title: "Administrative Distance (AD) mặc định trên Cisco IOS",
    columns: ["Nguồn tuyến (Route Source)", "AD mặc định", "Mã trong show ip route"],
    rows: [
      ["Connected interface", "0", "C (và L cho /32)"],
      ["Static route", "1", "S / S*"],
      ["eBGP", "20", "B"],
      ["EIGRP (Internal)", "90", "D"],
      ["OSPF", "110", "O / O IA"],
      ["IS-IS", "115", "i"],
      ["RIP", "120", "R"],
      ["EIGRP (External)", "170", "D EX"],
      ["iBGP", "200", "B"],
    ],
  },
  {
    id: "ports",
    title: "TCP / UDP Ports hay gặp trong đề CCNA",
    columns: ["Giao thức", "Port", "Transport", "Chức năng"],
    rows: [
      ["FTP Data / Control", "20 / 21", "TCP", "Truyền file có xác thực"],
      ["SSH / Telnet", "22 / 23", "TCP", "Quản trị từ xa (SSH mã hóa, Telnet plain)"],
      ["SMTP / DNS", "25 (TCP) / 53 (UDP+TCP)", "TCP / UDP", "Gửi mail / Phân giải tên miền"],
      ["DHCP Server / Client", "67 / 68", "UDP", "Cấp phát IP động (DORA)"],
      ["TFTP", "69", "UDP", "Truyền file nhẹ (backup IOS/config)"],
      ["HTTP / HTTPS", "80 / 443", "TCP", "Web / REST API"],
      ["NTP", "123", "UDP", "Đồng bộ thời gian mạng"],
      ["SNMP / SNMP Trap", "161 / 162", "UDP", "Giám sát & cảnh báo thiết bị"],
      ["Syslog", "514", "UDP", "Thu thập log tập trung"],
      ["CAPWAP Control / Data", "5246 / 5247", "UDP", "Tunnel giữa AP và WLC"],
    ],
  },
  {
    id: "syslog_stp",
    title: "8 Mức Syslog & Trạng thái cổng Rapid PVST+",
    columns: ["Syslog Level", "Tên mức độ", "STP (802.1D)", "Rapid PVST+ (802.1w)"],
    rows: [
      ["0", "Emergency (Unusable - nặng nhất)", "Disabled / Blocking", "Discarding"],
      ["1", "Alert (Immediate action)", "Listening", "Discarding"],
      ["2", "Critical", "Learning", "Learning"],
      ["3", "Error", "Forwarding", "Forwarding"],
      ["4", "Warning", "-", "-"],
      ["5", "Notification", "-", "-"],
      ["6", "Informational", "-", "-"],
      ["7", "Debugging (chi tiết nhất)", "-", "-"],
    ],
  },
];
