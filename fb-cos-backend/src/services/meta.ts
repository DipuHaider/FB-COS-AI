import axios from 'axios';

const GRAPH = 'https://graph.facebook.com/v19.0';

export async function schedulePost(
  pageToken: string,
  pageId: string,
  caption: string,
  imageUrl: string,
  scheduledUnixTime: number
): Promise<string> {
  const photoRes = await axios.post(`${GRAPH}/${pageId}/photos`, null, {
    params: { url: imageUrl, published: false, access_token: pageToken },
  });
  const photoId: string = photoRes.data.id;

  const postRes = await axios.post(`${GRAPH}/${pageId}/feed`, null, {
    params: {
      message: caption,
      attached_media: JSON.stringify([{ media_fbid: photoId }]),
      scheduled_publish_time: scheduledUnixTime,
      published: false,
      access_token: pageToken,
    },
  });

  return postRes.data.id as string;
}

export async function publishPostNow(
  pageToken: string,
  pageId: string,
  caption: string,
  imageUrl: string
): Promise<string> {
  const photoRes = await axios.post(`${GRAPH}/${pageId}/photos`, null, {
    params: { url: imageUrl, published: false, access_token: pageToken },
  });
  const photoId: string = photoRes.data.id;

  const postRes = await axios.post(`${GRAPH}/${pageId}/feed`, null, {
    params: {
      message: caption,
      attached_media: JSON.stringify([{ media_fbid: photoId }]),
      published: true,
      access_token: pageToken,
    },
  });

  return postRes.data.id as string;
}

export async function getPostInsights(
  postId: string,
  pageToken: string
): Promise<Record<string, number>> {
  const metrics = [
    'post_impressions',
    'post_reach',
    'post_engaged_users',
    'post_clicks',
    'post_saved',
  ].join(',');

  const res = await axios.get(`${GRAPH}/${postId}/insights`, {
    params: { metric: metrics, access_token: pageToken },
  });

  const result: Record<string, number> = {};
  for (const item of res.data.data as Array<{ name: string; values: Array<{ value: number }> }>) {
    result[item.name] = item.values?.[0]?.value ?? 0;
  }
  return result;
}

export async function getPageInsights(
  pageId: string,
  pageToken: string,
  since: number,
  until: number
): Promise<Record<string, number>> {
  const metrics = [
    'page_impressions',
    'page_reach',
    'page_fans_add',
    'page_post_engagements',
  ].join(',');

  const res = await axios.get(`${GRAPH}/${pageId}/insights`, {
    params: { metric: metrics, since, until, access_token: pageToken },
  });

  const result: Record<string, number> = {};
  for (const item of res.data.data as Array<{ name: string; values: Array<{ value: number }> }>) {
    result[item.name] = item.values?.reduce((sum, v) => sum + (v.value || 0), 0) ?? 0;
  }
  return result;
}

export async function verifyToken(accessToken: string): Promise<{ valid: boolean; name?: string; id?: string }> {
  try {
    const res = await axios.get(`${GRAPH}/me`, {
      params: { access_token: accessToken, fields: 'id,name' },
    });
    return { valid: true, name: res.data.name, id: res.data.id };
  } catch {
    return { valid: false };
  }
}
