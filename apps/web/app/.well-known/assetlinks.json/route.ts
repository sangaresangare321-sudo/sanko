export const dynamic = "force-static";

export async function GET() {
  return Response.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: "io.github.sangaresangare321_sudo.sanko",
          sha256_cert_fingerprints: [
            "DB:1D:B8:63:0F:1C:A4:83:36:F0:92:7F:9C:AF:11:E9:74:78:CA:8A:D8:87:1D:9A:82:7E:A7:FB:BD:7C:47:D7"
          ]
        }
      }
    ],
    { headers: { "Cache-Control": "public, max-age=3600" } }
  );
}
