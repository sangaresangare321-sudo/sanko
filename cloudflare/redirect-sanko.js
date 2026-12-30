export default {
  async fetch(request) {
    const destination = new URL(request.url);
    destination.protocol = "https:";
    destination.hostname = "sanness.sangaresangare321-sudo.workers.dev";
    destination.port = "";
    return Response.redirect(destination.toString(), 301);
  },
};
