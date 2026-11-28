import { Router } from 'express';
import {
  requireAdminSession,
  renderLogin,
  handleLogin,
  handleLogout,
  renderOverview,
  renderConfig,
  saveConfig,
  renderDates,
  createDateItem,
  updateDateItem,
  deleteDateItem,
  renderTracks,
  createTrackItem,
  updateTrackItem,
  deleteTrackItem,
  renderCommittee,
  createCommitteeItem,
  updateCommitteeItem,
  deleteCommitteeItem,
  renderTiers,
  createTierItem,
  updateTierItem,
  deleteTierItem,
  renderSpeakers,
  createSpeakerItem,
  updateSpeakerItem,
  deleteSpeakerItem,
  renderTravel,
  createHotelItem,
  updateHotelItem,
  deleteHotelItem,
  createAttractionItem,
  updateAttractionItem,
  deleteAttractionItem,
  renderSubmissions,
  updateProposalStatusEjs,
  toggleVerificationEjs
} from '../controllers/adminEjs.controller';

const router = Router();

router.get('/login', renderLogin);
router.post('/login', handleLogin);
router.post('/logout', handleLogout);

router.use(requireAdminSession);

router.get('/', renderOverview);
router.get('/config', renderConfig);
router.post('/config', saveConfig);

router.get('/dates', renderDates);
router.post('/dates', createDateItem);
router.post('/dates/:id/update', updateDateItem);
router.post('/dates/:id/delete', deleteDateItem);

router.get('/tracks', renderTracks);
router.post('/tracks', createTrackItem);
router.post('/tracks/:id/update', updateTrackItem);
router.post('/tracks/:id/delete', deleteTrackItem);

router.get('/committee', renderCommittee);
router.post('/committee', createCommitteeItem);
router.post('/committee/:id/update', updateCommitteeItem);
router.post('/committee/:id/delete', deleteCommitteeItem);

router.get('/tiers', renderTiers);
router.post('/tiers', createTierItem);
router.post('/tiers/:id/update', updateTierItem);
router.post('/tiers/:id/delete', deleteTierItem);

router.get('/speakers', renderSpeakers);
router.post('/speakers', createSpeakerItem);
router.post('/speakers/:id/update', updateSpeakerItem);
router.post('/speakers/:id/delete', deleteSpeakerItem);

router.get('/travel', renderTravel);
router.post('/hotels', createHotelItem);
router.post('/hotels/:id/update', updateHotelItem);
router.post('/hotels/:id/delete', deleteHotelItem);
router.post('/attractions', createAttractionItem);
router.post('/attractions/:id/update', updateAttractionItem);
router.post('/attractions/:id/delete', deleteAttractionItem);

router.get('/submissions', renderSubmissions);
router.post('/proposals/:id/status', updateProposalStatusEjs);
router.post('/verifications/:id/toggle', toggleVerificationEjs);

export default router;
