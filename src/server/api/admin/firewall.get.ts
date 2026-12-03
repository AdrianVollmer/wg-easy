import Database from '#server/utils/Database';
import WireGuard from '#server/utils/WireGuard';
import { WG_ENV } from '#server/utils/config';
import { buildFirewallMap } from '#server/utils/firewallMap';
import { definePermissionEventHandler } from '#server/utils/handler';

export default definePermissionEventHandler('admin', 'any', async () => {
  const wgInterface = await Database.interfaces.get();
  const userConfig = await Database.userConfigs.get();
  const clients = await WireGuard.getAllClients();

  return buildFirewallMap({
    firewallEnabled: wgInterface.firewallEnabled,
    enableIpv6: !WG_ENV.DISABLE_IPV6,
    ipv4Cidr: wgInterface.ipv4Cidr,
    ipv6Cidr: wgInterface.ipv6Cidr,
    defaultAllowedIps: userConfig.defaultAllowedIps,
    clients,
  });
});
